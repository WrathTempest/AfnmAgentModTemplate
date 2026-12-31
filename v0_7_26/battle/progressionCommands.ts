import { validDeploymentSize } from './rules';
import type { AppThunk } from '../store';
import type { BattleArtType } from '../types/battleArt';
import type { BattleStart } from '../types/battleSimulation';
import { battleArtMap } from '../data/battleArts/battleArts';
import { navigate } from '../store/slices/screenSlice';
import { beginBattle, clearEventBattle, updateBattleState } from '../store/slices/battleSlice';
import { advanceDays } from '../store/slices/calendarSlice';
import { endEvent } from '../store/slices/event/eventSlice';
import { battleArtLearned, battlePlayerArtEquipped } from './actions';
import {
  battleCrystalOffers,
  battleCrystalPool,
  playerKnownBattleArts,
  hasSectRaidRank,
  playerBattleSlots,
  PLAYER_BATTLE_ID,
  hasPreparedPlayerBattleArts,
} from './playerProgression';
import { findQuestBattle } from '../data/quests/sectBattleQuests';
import { battleInstructionStarted } from './progressionFlags';
import { createSectRaidAssignment, eligibleSectRaidRoster, sectRaidLoadoutKey } from './sectRaids';
import { battlePartyLocation, getNearbyBattleRoster } from './characterRoster';
import { getFlags } from '../util/getFlags';
import { getGlobalModFlags } from '../util/globalModFlags';

/** Discard the current encounter without resolving its quest or awarding a result. */
export const clearBattle = (): AppThunk => (dispatch, getState) => {
  const state = getState();
  if (state.battles.eventStateSnapshot) dispatch(endEvent());
  else dispatch(clearEventBattle());
  if (state.screen.screen === 'battles') dispatch(navigate('location'));
};

/** Leave preparation without deploying, spending time, or resolving either outcome branch. */
export const cancelBattlePreparation = (): AppThunk<boolean> => (dispatch, getState) => {
  const state = getState();
  if (state.battles.active || !state.battles.eventStateSnapshot) return false;
  dispatch(endEvent());
  if (state.screen.screen === 'battles') dispatch(navigate('location'));
  return true;
};

/** Also repair a tutorial already waiting in preparation from an older save. */
export const refreshBattleTrainingReserve = (): AppThunk => (dispatch, getState) => {
  const state = getState();
  const battles = state.battles;
  const raid = findQuestBattle(battles.raid?.id, battles.raid?.realm);
  if (!raid || raid.id !== 'training' || battles.active || !battles.eventStateSnapshot) return;
  if (raid.allies) {
    const authoredNames = new Set(
      raid.allies.flatMap(({ pool }) => pool.map((unit) => unit.name)),
    );
    const assignedRoster = battles.raid?.roster ?? [];
    if (
      assignedRoster.length === authoredNames.size &&
      assignedRoster.every((entry) => authoredNames.has(entry.unit.name))
    )
      return;
  } else if (battles.raid?.roster) {
    return;
  }
  const snapshot = battles.eventStateSnapshot;
  const step = snapshot.eventStepStack.at(-1)?.[snapshot.indexStack.at(-1) ?? 0];
  const realm =
    (step?.kind === 'battle' ? step.realm : undefined) ?? raid.realm ?? state.player.player.realm;
  const realmMode =
    (step?.kind === 'battle' ? step.realmMode : undefined) ?? raid.realmMode ?? 'true';
  const outerIds = new Set([
    ...state.sect.disciples
      .filter((disciple) => disciple.rank === 'outerDisciple')
      .map((disciple) => disciple.id),
    ...(realmMode === 'true'
      ? state.sect.authoredMembers
          .filter((member) => member.rank === 'outerDisciple')
          .map((member) => member.id)
      : []),
  ]);
  const candidates = eligibleSectRaidRoster(
    state.sect,
    state.characters,
    state.gameData.flags,
  ).filter((entry) => outerIds.has(entry.id));
  const eligibleIds = new Set(candidates.map((entry) => entry.id));
  const availableBuilds = new Set(candidates.map(sectRaidLoadoutKey)).size;
  const selectedBuilds = new Set(
    candidates
      .filter((entry) => battles.raid?.rosterIds.includes(entry.id))
      .map(sectRaidLoadoutKey),
  ).size;
  const placedIds = new Set(battles.formation.units.map((unit) => unit.rosterUnitId));
  const retained = candidates.filter((entry) => placedIds.has(entry.id));
  const retainedBuilds = new Set(retained.map(sectRaidLoadoutKey)).size;
  const reserveSize = Math.min(raid.capacity * 2 - 1, eligibleIds.size);
  if (
    battles.raid?.realm === realm &&
    battles.raid.realmMode === realmMode &&
    battles.raid.rosterIds.length === Math.min(raid.capacity * 2 - 1, eligibleIds.size) &&
    new Set(battles.raid.rosterIds).size === battles.raid.rosterIds.length &&
    battles.raid.rosterIds.every((id) => eligibleIds.has(id)) &&
    selectedBuilds >= Math.min(reserveSize - retained.length + retainedBuilds, availableBuilds)
  )
    return;
  const assignment = createSectRaidAssignment(
    raid,
    state.sect,
    state.characters,
    state.gameData.flags,
    realm,
    realmMode,
    {
      ...battles.raid,
      id: raid.id,
      realm,
      rosterIds: retained.map((entry) => entry.id),
    },
  );
  dispatch(
    updateBattleState({
      ...battles,
      realm: assignment.realm,
      raid: assignment,
      ...(raid.allies ? { formation: { ...battles.formation, units: [] } } : {}),
    }),
  );
};

/** Expand older preparations without replacing disciples the player has already placed. */
export const refreshBattleReserve = (): AppThunk => (dispatch, getState) => {
  const state = getState();
  const battles = state.battles;
  const current = battles.raid;
  if (!current || battles.active || !battles.eventStateSnapshot) return;
  if (current.id === 'training') {
    dispatch(refreshBattleTrainingReserve());
    return;
  }
  const raid = current.definition ?? findQuestBattle(current.id, current.realm);
  if (!raid) return;
  const eligible = new Set(
    eligibleSectRaidRoster(state.sect, state.characters, state.gameData.flags).map(
      (entry) => entry.id,
    ),
  );
  const count =
    current.roster?.length ?? current.rosterIds.filter((id) => eligible.has(id)).length + 1;
  if (count >= Math.ceil(raid.capacity * 1.5) && count <= raid.capacity * 2) return;
  const placedIds = new Set(battles.formation.units.map((unit) => unit.rosterUnitId));
  const retainedIds = [
    ...current.rosterIds.filter((id) => placedIds.has(id)),
    ...current.rosterIds.filter((id) => !placedIds.has(id)),
  ];
  const assignment = createSectRaidAssignment(
    raid,
    state.sect,
    state.characters,
    state.gameData.flags,
    current.realm,
    current.realmMode,
    { ...current, rosterIds: retainedIds },
  );
  if (assignment.rosterIds.join('|') === current.rosterIds.join('|')) return;
  dispatch(
    updateBattleState({
      ...battles,
      raid: { ...assignment, definition: current.definition },
    }),
  );
};

export const exchangeBattleCrystal =
  (crystal: string): AppThunk<string | undefined> =>
  (dispatch, getState) => {
    const state = getState();
    const flags = state.gameData.flags ?? {};
    if (
      !hasSectRaidRank(state.sect.rank) ||
      !flags[battleInstructionStarted] ||
      state.battles.active
    )
      return;
    const offer = battleCrystalOffers.find((entry) => entry.crystal.name === crystal);
    if (
      !offer ||
      (state.inventory.items.find((item) => item.name === crystal)?.stacks ?? 0) < offer.cost
    )
      return;
    const pool = battleCrystalPool(
      offer.school,
      playerKnownBattleArts(state.battles, flags),
      flags,
    );
    if (!pool.length) return;
    const art = pool[Math.floor(Math.random() * pool.length)];
    dispatch(battleArtLearned({ art: art.name, crystal, cost: offer.cost }));
    return art.name;
  };

/** Recheck payment and the remaining pool after every draw, including the neutral fallback. */
export const exchangeBattleCrystals =
  (crystal: string, count: number): AppThunk<string[]> =>
  (dispatch, getState) => {
    const available = getState().inventory.items.find((item) => item.name === crystal)?.stacks ?? 0;
    const limit = Math.min(available, Math.max(0, Math.floor(count)));
    const learned: string[] = [];
    for (let index = 0; index < limit; index++) {
      const art = dispatch(exchangeBattleCrystal(crystal));
      if (!art) break;
      learned.push(art);
    }
    return learned;
  };

export const equipPlayerBattleArt =
  (slot: BattleArtType, name: string): AppThunk<boolean> =>
  (dispatch, getState) => {
    const state = getState();
    const flags = state.gameData.flags ?? {};
    if (
      !hasSectRaidRank(state.sect.rank) ||
      !flags[battleInstructionStarted] ||
      state.battles.active
    )
      return false;
    if (!name || !playerBattleSlots(flags).includes(slot)) return false;
    if (name) {
      const art = battleArtMap[name];
      if (!art || art.type !== slot || !playerKnownBattleArts(state.battles, flags).includes(name))
        return false;
    }
    const next = {
      ...state.battles,
      playerArts: { ...state.battles.playerArts, [slot]: name },
    };
    dispatch(
      battlePlayerArtEquipped({
        slot,
        name,
        prepared: hasPreparedPlayerBattleArts(next, flags),
      }),
    );
    return true;
  };

/** Recheck preparation against the current assignment before committing an immutable replay. */
export const beginSectRaidBattle =
  (id: string, initial: BattleStart): AppThunk<boolean> =>
  (dispatch, getState) => {
    const state = getState();
    const assignment = state.battles.raid;
    const raid = assignment?.definition ?? findQuestBattle(assignment?.id, assignment?.realm);
    const playerMayBringCompanions =
      !assignment?.roster || assignment.id.startsWith('beastWave:');
    const playerMayFight = playerMayBringCompanions || assignment?.id === 'training';
    const nearbyCharacters = new Set(
      playerMayBringCompanions
        ? getNearbyBattleRoster(
            state.characters,
            getFlags(state, getGlobalModFlags()),
            battlePartyLocation(state.battles, state.location.current),
            state.fallenStar,
            state.sect,
            assignment?.realm ?? state.battles.realm,
            state.player.player.realm,
          ).map((entry) => entry.id)
        : [],
    );
    if (
      !state.battles.eventStateSnapshot ||
      !assignment ||
      !raid ||
      !initial.encounter.sectRaid ||
      initial.encounter.sectRaid.id !== raid.id ||
      initial.encounter.sectRaid.realm !== assignment.realm ||
      (initial.encounter.sectRaid.realmMode ?? 'true') !== (assignment.realmMode ?? 'true') ||
      state.battles.active ||
      !validDeploymentSize(initial.formation, initial.encounter.capacity) ||
      initial.formation.units.some(
        (unit) =>
          (unit.rosterUnitId.startsWith('character:') &&
            !nearbyCharacters.has(unit.rosterUnitId)) ||
          ((!playerMayFight || unit.rosterUnitId !== PLAYER_BATTLE_ID) &&
            !nearbyCharacters.has(unit.rosterUnitId) &&
            !assignment.rosterIds.includes(unit.rosterUnitId)),
      )
    )
      return false;
    dispatch(beginBattle({ id, initial }));
    const snapshot = state.battles.eventStateSnapshot;
    const eventStep = snapshot?.eventStepStack.at(-1)?.[snapshot.indexStack.at(-1) ?? 0];
    const days = eventStep?.kind === 'battle' ? (eventStep.timeCostDays ?? raid.days) : raid.days;
    if (days) dispatch(advanceDays(days));
    return true;
  };
