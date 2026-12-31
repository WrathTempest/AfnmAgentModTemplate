import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { firmament } from '../../data/worldShaping/firmament';
import { mapAspect } from '../../data/worldShaping/landscapes';
import { familyLoadouts, worldPopulation } from '../../data/worldShaping/population';
import { soulPillar, startingProvinces } from '../../data/worldShaping/provinces';
import { createProvinces } from '../../screens/worldShaping/map/provinces';
import type { LifeFlourishingState } from '../../types/breakthrough';
import type { Realm } from '../../types/realm';
import type { WorldAspect } from '../../types/worldAspect';
import type {
  QitherSkill,
  WorldAspectCounts,
  WorldDevelopment,
  WorldDevelopmentBonuses,
  WorldProvince,
  WorldShapingBattle,
  WorldShapingState,
} from '../../types/worldShaping';
import { worldDevelopments } from '../../util/worldDevelopments';
import { canOpenWorldShaping } from '../../util/soulWorldScreen';
import type { AppThunk } from '..';

export const shapingCap = 100;
export const shapingPerMonth = 3;
export const claimsPerPoint = 5;
export const developmentLimits: Partial<Record<WorldDevelopment['kind'], number>> = {
  shrine: 3,
  altar: 3,
};

const initialState: WorldShapingState = {
  provinces: {},
  breachedStrata: [],
  shaping: shapingCap,
  qitherPoints: 0,
  unlockedSkillIds: [],
};

// Keep the atlas and its cyclic neighbour references out of campaign saves.
let atlas: ReturnType<typeof createProvinces> | undefined;
function geography() {
  return (atlas ??= createProvinces());
}

type ProvinceId = WorldProvince['id'];
type AspectId = WorldAspect['id'];

/** Seed new worlds and fill the new inner provinces in older saves. A claimed
 * site with no development was deliberately cleared and must stay empty. */
export function initializeWorldShaping(
  state: WorldShapingState,
  realm: Realm,
  life?: LifeFlourishingState,
): WorldShapingState {
  if (!life?.worldAspectId || !canOpenWorldShaping(realm, life)) return state;
  if (startingProvinces.every(({ id }) => state.provinces[id])) return state;

  const figment = life.storedFigments.find((f) => f.id === life.manifestation?.figmentId);
  const { families } = worldPopulation(figment?.primarySpecies, figment?.secondarySpecies);
  const loadouts = familyLoadouts(families);
  if (!loadouts.length) return state;

  const aspectId = state.pillarAspectId ?? life.worldAspectId;
  const provinces = { ...state.provinces };
  for (const [order, { id }] of startingProvinces.entries()) {
    const loadout = loadouts[order % loadouts.length];
    provinces[id] ??= {
      status: 'claimed',
      aspectId,
      development: { kind: 'sect', loadoutName: loadout.name },
    };
  }
  return { ...state, provinces };
}

export function worldDevelopmentBonuses(state: WorldShapingState): WorldDevelopmentBonuses {
  const bonuses: WorldDevelopmentBonuses = {
    sect: {},
    workshop: {},
    city: { all: {} },
    shrine: { all: {} },
    altar: { all: {} },
  };
  if (!Object.values(state.provinces).some((p) => p?.status === 'claimed' && p.development))
    return bonuses;
  const { provinces, pillar } = geography();
  for (const { development, aspectId, count } of worldDevelopments(provinces, pillar, state)) {
    const add = (counts: WorldAspectCounts = {}) => {
      const previous = Object.hasOwn(counts, aspectId) ? counts[aspectId] : undefined;
      return { ...counts, [aspectId]: (previous ?? 0) + count };
    };
    if (development.kind === 'sect' || development.kind === 'workshop') {
      const key = development.kind === 'sect' ? development.loadoutName : development.treasureName;
      const assignments = bonuses[development.kind];
      const counts = Object.hasOwn(assignments, key) ? assignments[key] : undefined;
      bonuses[development.kind] = { ...assignments, [key]: add(counts) };
    } else {
      const shared = bonuses[development.kind];
      shared.all = add(shared.all);
    }
  }
  return bonuses;
}

export function currentFirmament(state: WorldShapingState) {
  return firmament.find(({ stratum }) => !state.breachedStrata.includes(stratum));
}

export function canChallengeFirmament(state: WorldShapingState) {
  const current = currentFirmament(state);
  return (
    !!current &&
    geography().provinces.some(
      (p) => p.stratum === current.stratum && p.rim && state.provinces[p.id]?.status === 'claimed',
    )
  );
}

export function blockedApproach(state: WorldShapingState, province: WorldProvince) {
  const { approach } = province;
  if (
    approach &&
    !state.provinces[province.id] &&
    state.provinces[approach.id]?.status !== 'claimed'
  )
    return approach;
}

export function canCleanseProvince(state: WorldShapingState, province: WorldProvince) {
  const { pillar } = geography();
  return (
    province.id !== pillar.id &&
    !state.provinces[province.id] &&
    (province.stratum === currentFirmament(state)?.stratum ||
      state.breachedStrata.includes(province.stratum)) &&
    province.neighbors.some(
      (n) => n.id === pillar.id || state.provinces[n.id]?.status === 'claimed',
    )
  );
}

/** A tie, including the first claim beside the pillar, uses the chosen major aspect. */
export function defaultProvinceAspect(
  state: WorldShapingState,
  province: WorldProvince,
  primary: AspectId,
) {
  const votes = new Map<AspectId, number>();
  for (const neighbor of province.neighbors) {
    const entry = state.provinces[neighbor.id];
    if (entry?.status === 'claimed')
      votes.set(entry.aspectId, (votes.get(entry.aspectId) ?? 0) + 1);
  }
  let best = primary;
  let highest = 0;
  for (const [aspect, count] of votes) {
    if (count > highest) {
      highest = count;
      best = aspect;
    } else if (count === highest) best = primary;
  }
  return best;
}

const worldShapingSlice = createSlice({
  name: 'worldShaping',
  initialState,
  reducers: {
    winWorldShapingBattle(state, { payload: target }: PayloadAction<WorldShapingBattle>) {
      if (target.kind === 'firmament') {
        if (currentFirmament(state)?.stratum !== target.stratum || !canChallengeFirmament(state))
          return;
        state.breachedStrata.push(target.stratum);
        state.qitherPoints++;
        return;
      }
      const province = geography().provinces.find((p) => p.id === target.provinceId);
      if (province && canCleanseProvince(state, province))
        state.provinces[province.id] = { status: 'cleansed' };
    },
    claimProvince(
      state,
      {
        payload: { provinceId, primary },
      }: PayloadAction<{ provinceId: ProvinceId; primary: AspectId }>,
    ) {
      if (state.provinces[provinceId]?.status !== 'cleansed') return;
      const province = geography().provinces.find((p) => p.id === provinceId);
      if (!province) return;
      const rim = firmament.find((r) => r.stratum === province.stratum);
      if (!rim || state.shaping < rim.claimCost) return;
      const aspectId = defaultProvinceAspect(state, province, primary);
      if (!mapAspect(aspectId)) return;
      state.shaping -= rim.claimCost;
      state.provinces[provinceId] = { status: 'claimed', aspectId };
      const claims = Object.values(state.provinces).filter((p) => p?.status === 'claimed').length;
      if (claims % claimsPerPoint === 0) state.qitherPoints++;
      state.qitherPoints += province.keystone?.qitherPoints ?? 0;
    },
    reshapeProvince(
      state,
      {
        payload: { provinceId, aspectId },
      }: PayloadAction<{ provinceId: ProvinceId; aspectId: AspectId }>,
    ) {
      if (!mapAspect(aspectId)) return;
      if (provinceId === soulPillar.id) {
        state.pillarAspectId = aspectId;
        return;
      }
      const entry = state.provinces[provinceId];
      if (entry?.status === 'claimed') entry.aspectId = aspectId;
    },
    setWorldDevelopment(
      state,
      {
        payload: { provinceId, development },
      }: PayloadAction<{ provinceId: ProvinceId; development?: WorldDevelopment }>,
    ) {
      const entry = state.provinces[provinceId];
      if (
        entry?.status !== 'claimed' ||
        !geography().provinces.some((p) => p.id === provinceId && p.seat)
      )
        return;
      if (!development) {
        delete entry.development;
        return;
      }
      const { kind } = development;
      const limit = developmentLimits[kind];
      if (limit !== undefined && entry.development?.kind !== kind) {
        const count = Object.values(state.provinces).filter(
          (p) => p?.status === 'claimed' && p.development?.kind === kind,
        ).length;
        if (count >= limit) return;
      }
      entry.development = development;
    },
    advanceWorldShapingMonth(state) {
      state.shaping = Math.min(shapingCap, state.shaping + shapingPerMonth);
    },
    meditateAtPillar(state) {
      state.shaping = shapingCap;
    },
    unlockQitherSkill: {
      prepare(skill: QitherSkill) {
        return { payload: { id: skill.id, cost: skill.cost, parent: skill.parent?.id } };
      },
      reducer(
        state,
        {
          payload: { id, cost, parent },
        }: PayloadAction<{ id: QitherSkill['id']; cost: number; parent?: QitherSkill['id'] }>,
      ) {
        if (
          !Number.isSafeInteger(cost) ||
          cost < 0 ||
          state.qitherPoints < cost ||
          state.unlockedSkillIds.includes(id)
        )
          return;
        if (parent && !state.unlockedSkillIds.includes(parent)) return;
        state.qitherPoints -= cost;
        state.unlockedSkillIds.push(id);
      },
    },
  },
});

export const {
  winWorldShapingBattle,
  reshapeProvince,
  setWorldDevelopment,
  advanceWorldShapingMonth,
  meditateAtPillar,
  unlockQitherSkill,
} = worldShapingSlice.actions;

export function claimProvince(provinceId: ProvinceId): AppThunk {
  return (dispatch, getState) => {
    const primary = getState().breakthrough.lifeFlourishing?.worldAspectId;
    if (primary) dispatch(worldShapingSlice.actions.claimProvince({ provinceId, primary }));
  };
}

export default worldShapingSlice.reducer;
