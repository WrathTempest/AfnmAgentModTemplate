import { getCorruptionName } from '../../util/itemCorruption';
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  strongholdQuartersOpenedMonth,
  strongholdTeachingOpenedMonth,
} from '../../data/quests/demonicStrongholdFlags';
import type { Action } from 'redux';
import type { ThunkAction } from 'redux-thunk';
import {
  createInitialSectPopulation,
  INITIAL_SECT_CALENDAR,
} from '../../data/sect/sectPopulation';
import {
  createInitialAuthoredSectMembers,
  syncAuthoredSectMembers,
} from '../../data/sect/sectAuthoredMembers';
import { characterMap } from '../../data/characters/characters';
import {
  tidaoFengBadPath,
  tidaoFengBadPathMonth,
  tidaoFengDefeated,
} from '../../data/quests/questFlags';
import { getSectPromotionRuleByTournamentId } from '../../data/sect/sectPromotionSchedule';
import type { ItemDesc } from '../../types/item';
import type { Realm, RealmProgress } from '../../types/realm';
import type {
  SectAuthoredMember,
  SectCalendarStamp,
  SectServiceOrder,
  SectCharacterMember,
  SectMemberStatus,
  SectPromotionProfile,
  SectRank,
  SectRosterMember,
  SectSimulationContext,
  SectState,
  SectDisciple,
} from '../../types/sect';
import { createSectPlayerRealmAdvancementEvent } from '../../util/sectPlayerRealmAdvancement';
import { getNextSectRank, sectRanks } from '../../types/sect';
import { getCharacterStats } from '../../util/getCharacterStats';
import { getFlags, selectGameFlagsInput } from '../../util/getFlags';
import { getGlobalModFlags } from '../../util/globalModFlags';
import {
  canRankAccessRealm,
  getCommissionCraftingCost,
  getDiscoveredMaterialNames,
  getMaterialRequestCost,
  getReforgeServiceCost,
  getSectServiceCollectionItems,
  getSectMaterialRequestOptions,
  getSectServiceItemRealm,
  isSectServiceAvailable,
  makeCommissionCraftingService,
  makeMaterialRequestService,
  makeReforgeService,
  MAX_SECT_SERVICE_HISTORY,
} from '../../util/sectServices';
import { itemMap } from '../../data/items/items';
import { getFullItem } from '../../util/getFullItem';
import { getReforgeMaterialCosts } from '../../screens/reforge/getReforgeMaterialCosts';
import { findMatchingItem } from '../../util/itemMatching';
import { addItemBatch, batchEditInventory } from './inventorySlice';
import { recordSectPopulationEvent } from '../../util/sectHistoryArchive';
import {
  resolveSectPromotionTournament,
  simulateSectPopulationToMonth,
  syncSectWorldDisciples,
} from '../../util/sectSimulation';
import type { RootState } from '..';

export interface SectRankTransition {
  from: SectRank | undefined;
  to: SectRank;
  promotedAt: SectCalendarStamp;
}

const createEmptySectState = (): SectState => ({
  rank: 'outerDisciple',
  simulationVersion: 1,
  disciples: [],
  authoredMembers: createInitialAuthoredSectMembers(),
  nextDiscipleSequence: 0,
  lastSimulatedMonth: {
    year: INITIAL_SECT_CALENDAR.year,
    month: INITIAL_SECT_CALENDAR.month,
  },
  populationEvents: [],
  services: [],
  serviceHistory: [],
  nextServiceSequence: 0,
});

/** Creates the initial generated population after the active save has loaded. */
export const createInitialSectState = (): SectState => {
  const disciples = createInitialSectPopulation();
  const state: SectState = {
    ...createEmptySectState(),
    disciples,
    nextDiscipleSequence: disciples.length,
  };
  syncSectWorldDisciples(state, INITIAL_SECT_CALENDAR);
  return state;
};

// Keep the Redux reducer import-safe. Generated names must not be created before
// the TranslationProvider has loaded the locale for the active save.
export const initialSectState = createEmptySectState();

export const applySectRankTransition = (
  state: SectState,
  transition: SectRankTransition,
): boolean => {
  if (state.rank !== transition.from || getNextSectRank(transition.from) !== transition.to) {
    return false;
  }

  state.rank = transition.to;
  state.promotedAt = {
    ...(state.promotedAt ?? {}),
    [transition.to]: transition.promotedAt,
  };
  return true;
};

const sectSlice = createSlice({
  name: 'sect',
  initialState: initialSectState,
  reducers: {
    markGuidanceUnavailable: (
      state,
      action: PayloadAction<{ quarter: number; discipleId: string }>,
    ) => {
      const { quarter, discipleId } = action.payload;
      if (state.unavailableGuidance?.quarter !== quarter) {
        state.unavailableGuidance = { quarter, discipleIds: [] };
      }
      if (!state.unavailableGuidance.discipleIds.includes(discipleId)) {
        state.unavailableGuidance.discipleIds.push(discipleId);
      }
    },
    saveDiscipleGuidance: (
      state,
      action: PayloadAction<{
        discipleId: string;
        guidance: NonNullable<SectDisciple['guidance']>;
      }>,
    ) => {
      const disciple = state.disciples.find((entry) => entry.id === action.payload.discipleId);
      if (disciple && disciple.realm === action.payload.guidance.realm) {
        disciple.guidance = action.payload.guidance;
      }
    },
    advanceSectRank: (state, action: PayloadAction<SectRankTransition>) => {
      applySectRankTransition(state, action.payload);
    },
    initializeSectState: () => createInitialSectState(),
    advanceSectPopulationMonth: (
      state,
      action: PayloadAction<Pick<SectCalendarStamp, 'year' | 'month'>>,
    ) => {
      simulateSectPopulationToMonth(state, action.payload);
    },
    recordPlayerSectRealmAdvancement: (
      state,
      action: PayloadAction<{
        playerName: string;
        fromRealm: Realm;
        toRealm: Realm;
        fromRealmProgress: RealmProgress;
        toRealmProgress: RealmProgress;
        at: SectCalendarStamp;
      }>,
    ) => {
      state.populationEvents ??= [];
      recordSectPopulationEvent(
        state,
        createSectPlayerRealmAdvancementEvent(
          action.payload.playerName,
          action.payload.fromRealm,
          action.payload.toRealm,
          action.payload.fromRealmProgress,
          action.payload.toRealmProgress,
          action.payload.at,
        ),
      );
    },
    replaceSectState: (_state, action: PayloadAction<SectState>) => ({
      ...action.payload,
      serviceHistory: action.payload.serviceHistory?.slice(-MAX_SECT_SERVICE_HISTORY),
    }),
    registerSectCharacterMember: (state, action: PayloadAction<SectCharacterMember>) => {
      state.authoredMembers ??= createInitialAuthoredSectMembers();
      const existingIndex = state.authoredMembers.findIndex(
        (member) => member.id === action.payload.id,
      );
      if (existingIndex === -1) {
        state.authoredMembers.push(action.payload);
        return;
      }
      state.authoredMembers[existingIndex] = action.payload;
    },
    setAuthoredSectMemberStatus: (
      state,
      action: PayloadAction<{
        memberId: string;
        status: SectMemberStatus;
        changedAt: SectCalendarStamp;
      }>,
    ) => {
      state.authoredMembers ??= createInitialAuthoredSectMembers();
      const member = state.authoredMembers.find((entry) => entry.id === action.payload.memberId);
      if (member) {
        member.status = action.payload.status;
        member.statusChangedAt = action.payload.changedAt;
      }
    },
    setAuthoredSectMemberRank: (
      state,
      action: PayloadAction<{ memberId: string; rank: SectRank; rankedAt: SectCalendarStamp }>,
    ) => {
      state.authoredMembers ??= createInitialAuthoredSectMembers();
      const member = state.authoredMembers.find(
        (entry) => entry.id === action.payload.memberId && entry.memberType === 'character',
      );
      if (!member || member.memberType !== 'character') {
        return;
      }
      member.rank = action.payload.rank;
      member.role = action.payload.rank === 'elder' ? 'elder' : 'disciple';
      member.rankedAt = action.payload.rankedAt;
    },
    grantSectDiscipleQitherAccess: (
      state,
      action: PayloadAction<{
        discipleId: string;
        source: 'authored' | 'player';
        grantedAt: SectCalendarStamp;
      }>,
    ) => {
      const disciple = state.disciples.find((entry) => entry.id === action.payload.discipleId);
      if (disciple && !disciple.qitherAccess) {
        disciple.qitherAccess = {
          source: action.payload.source,
          grantedAt: action.payload.grantedAt,
        };
      }
    },
    resolveSectPromotionTournamentResult: (
      state,
      action: PayloadAction<{
        tournamentId: string;
        year: number;
        promotedMemberIds: string[];
        playerPlacement: number;
        resolvedAt: SectCalendarStamp;
      }>,
    ) => {
      const rule = getSectPromotionRuleByTournamentId(action.payload.tournamentId);
      const tournament = rule
        ? state.promotionTournaments?.find(
            (entry) => entry.ruleId === rule.id && entry.year === action.payload.year,
          )
        : undefined;
      if (tournament) {
        resolveSectPromotionTournament(state, tournament, action.payload.resolvedAt, {
          promotedMemberIds: action.payload.promotedMemberIds,
          playerParticipated: true,
          playerPlacement: action.payload.playerPlacement,
        });
      }
    },
    setSectWorldEncounterCooldown: (
      state,
      action: PayloadAction<{ discipleId: string; encounterId: string; cooldown: number }>,
    ) => {
      const worldDisciple = state.worldDisciples?.find(
        (entry) => entry.discipleId === action.payload.discipleId,
      );
      if (worldDisciple) {
        worldDisciple.encounterCooldowns[action.payload.encounterId] = action.payload.cooldown;
      }
    },
    setSectWorldSparCooldown: (
      state,
      action: PayloadAction<{ discipleId: string; cooldown: number }>,
    ) => {
      const worldDisciple = state.worldDisciples?.find(
        (entry) => entry.discipleId === action.payload.discipleId,
      );
      if (worldDisciple) {
        worldDisciple.sparCooldown = action.payload.cooldown;
      }
    },
    addSectServiceOrder: (state, action: PayloadAction<SectServiceOrder>) => {
      state.services ??= [];
      state.serviceHistory ??= [];
      state.nextServiceSequence ??= 0;
      state.services.push(action.payload);
      state.nextServiceSequence += 1;
      state.serviceHistory.push({
        id: `${action.payload.id}:requested`,
        serviceId: action.payload.id,
        kind: action.payload.kind,
        outcome: 'requested',
        at: { ...action.payload.requestedAt },
        text: 'The sect recorded the service request.',
      });
      if (state.serviceHistory.length > MAX_SECT_SERVICE_HISTORY) {
        state.serviceHistory.splice(0, state.serviceHistory.length - MAX_SECT_SERVICE_HISTORY);
      }
    },
    resumeFailedSectMaterialRequests: (state) => {
      for (const order of state.services ?? []) {
        if (
          order.kind !== 'materialRequest' ||
          order.status !== 'ready' ||
          order.outcome !== 'failure'
        )
          continue;
        order.status = 'active';
        order.outcome = undefined;
        order.deliveredQuantity = undefined;
        order.retrievalDelayed = true;
        order.assignedDiscipleId = undefined;
        order.assignedDiscipleName = undefined;
        order.assignedAt = undefined;
        order.resolvesAt = undefined;
      }
    },
    markSectServiceCollected: (
      state,
      action: PayloadAction<{ serviceId: string; collectedAt: SectCalendarStamp }>,
    ) => {
      const order = state.services?.find((entry) => entry.id === action.payload.serviceId);
      if (!order || order.status !== 'ready') {
        return;
      }
      order.status = 'collected';
      state.serviceHistory ??= [];
      state.serviceHistory.push({
        id: `${order.id}:collected`,
        serviceId: order.id,
        kind: order.kind,
        outcome: 'collected',
        at: { ...action.payload.collectedAt },
        text: 'The service result was collected.',
      });
      if (state.serviceHistory.length > MAX_SECT_SERVICE_HISTORY) {
        state.serviceHistory.splice(0, state.serviceHistory.length - MAX_SECT_SERVICE_HISTORY);
      }
    },
  },
});

export const {
  markGuidanceUnavailable,
  saveDiscipleGuidance,
  advanceSectPopulationMonth,
  advanceSectRank,
  grantSectDiscipleQitherAccess,
  initializeSectState,
  recordPlayerSectRealmAdvancement,
  registerSectCharacterMember,
  replaceSectState,
  resolveSectPromotionTournamentResult,
  setAuthoredSectMemberRank,
  setAuthoredSectMemberStatus,
  setSectWorldEncounterCooldown,
  setSectWorldSparCooldown,
  addSectServiceOrder,
  resumeFailedSectMaterialRequests,
  markSectServiceCollected,
} = sectSlice.actions;

export const createSectSimulationContext = (state: RootState): SectSimulationContext => {
  const flags = getFlags(selectGameFlagsInput(state), getGlobalModFlags());
  const authoredPromotionProfiles: Record<string, SectPromotionProfile> = {};

  for (const member of state.sect.authoredMembers ?? []) {
    if (
      member.memberType !== 'character' ||
      member.status !== 'active' ||
      member.role !== 'disciple' ||
      member.rankProgression !== 'simulated'
    ) {
      continue;
    }
    const character = characterMap[member.characterName];
    if (!character || character.definitions.length === 0) {
      continue;
    }
    const stats = getCharacterStats(character, state.characters, flags);
    authoredPromotionProfiles[member.characterName] = {
      realm: stats.realm,
      realmProgress: stats.realmProgress,
    };
  }

  return {
    authoredPromotionProfiles,
    strongholdQuartersOpenedMonth: flags[strongholdQuartersOpenedMonth] || undefined,
    strongholdTeachingOpenedMonth: flags[strongholdTeachingOpenedMonth] || undefined,
    // The global month counter starts in December, immediately before the initial roster.
    tidaoFengBetrayalAfterMonth:
      flags[tidaoFengBadPath] === 1 && !flags[tidaoFengDefeated]
        ? INITIAL_SECT_CALENDAR.year * 12 +
          INITIAL_SECT_CALENDAR.month -
          2 +
          (flags[tidaoFengBadPathMonth] ?? 0)
        : undefined,
  };
};

export const createCaughtUpSectState = (
  state: SectState,
  at: Pick<SectCalendarStamp, 'year' | 'month'>,
  context: SectSimulationContext = {},
): SectState => {
  const nextState = structuredClone(state);
  simulateSectPopulationToMonth(nextState, at, context);
  return nextState;
};

export const catchUpSectPopulation = (
  at: Pick<SectCalendarStamp, 'year' | 'month'>,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    const sect = structuredClone(state.sect);
    syncAuthoredSectMembers(
      sect,
      { ...at, day: state.calendar.day },
      getFlags(selectGameFlagsInput(state), getGlobalModFlags()),
    );
    const normalizedState = { ...state, sect };
    dispatch(
      replaceSectState(
        createCaughtUpSectState(sect, at, createSectSimulationContext(normalizedState)),
      ),
    );
  };
};

interface SectRootState {
  sect: SectState;
}

export interface SectPopulationCounts {
  total: number;
  outerDisciple: number;
  innerDisciple: number;
  coreDisciple: number;
  elder: number;
}

export const selectSectRank = (state: SectRootState): SectRank => state.sect.rank;
export const selectSectDisciples = (state: SectRootState) =>
  state.sect.disciples ?? initialSectState.disciples;
export const selectSectAuthoredMembers = (state: SectRootState): SectAuthoredMember[] =>
  state.sect.authoredMembers ?? initialSectState.authoredMembers;
export const selectSectRoster = (state: SectRootState): SectRosterMember[] => [
  ...selectSectAuthoredMembers(state),
  ...selectSectDisciples(state),
];
export const selectSectDisciplesByRank = (state: SectRootState, rank: SectRank) =>
  selectSectDisciples(state).filter((disciple) => disciple.rank === rank);
export const selectSectPopulationCounts = (state: SectRootState): SectPopulationCounts => {
  const disciples = selectSectDisciples(state);
  const counts: SectPopulationCounts = {
    total: disciples.length,
    outerDisciple: 0,
    innerDisciple: 0,
    coreDisciple: 0,
    elder: 0,
  };
  for (const disciple of disciples) {
    counts[disciple.rank] += 1;
  }
  for (const member of selectSectAuthoredMembers(state)) {
    if (member.status !== 'active') {
      continue;
    }
    const rank = member.memberType === 'player' ? state.sect.rank : member.rank;
    if (rank) {
      counts[rank] += 1;
      counts.total += 1;
    }
  }
  return counts;
};
export const selectSectPopulationByRank = (state: SectRootState) => {
  const counts = selectSectPopulationCounts(state);
  return sectRanks.map((rank) => ({ rank, count: counts[rank] }));
};

const currentSectCalendarStamp = (state: RootState): SectCalendarStamp => ({
  year: state.calendar.year,
  month: state.calendar.month,
  day: state.calendar.day,
});

const nextSectServiceId = (state: RootState): string =>
  `sect-service-${(state.sect.nextServiceSequence ?? 0).toString().padStart(5, '0')}`;

const inventoryDesc = (item: ItemDesc): ItemDesc & { stacks: number } => ({
  name: item.name,
  stacks: item.stacks ?? 1,
  hiddenPotential: item.hiddenPotential,
  harmonyAugment: item.harmonyAugment,
  attunements: item.attunements,
  corruption: getCorruptionName(item.corruption),
  enchantment: item.enchantment,
});

const canStartSectService = (state: RootState, kind: SectServiceOrder['kind']): boolean =>
  isSectServiceAvailable(state.sect.rank, kind);

export const requestSectMaterial = (
  itemName: string,
  quantity: number,
): ThunkAction<boolean, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    if (
      !canStartSectService(state, 'materialRequest') ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 1000
    ) {
      return false;
    }
    const playerRealm = state.player.player.realmOverride ?? state.player.player.realm;
    const item = getSectMaterialRequestOptions(
      state.sect.rank,
      getDiscoveredMaterialNames(
        state.inventory,
        playerRealm,
        getFlags(selectGameFlagsInput(state), getGlobalModFlags()),
      ),
    ).find((entry) => entry.name === itemName);
    if (!item) {
      return false;
    }
    const cost = getMaterialRequestCost(item, quantity, playerRealm);
    if (state.inventory.favour < cost) {
      return false;
    }

    dispatch(
      batchEditInventory({
        favour: -cost,
      }),
    );
    dispatch(
      addSectServiceOrder(
        makeMaterialRequestService(
          nextSectServiceId(state),
          currentSectCalendarStamp(state),
          item.name,
          quantity,
          cost,
        ),
      ),
    );
    return true;
  };
};

export const commissionSectCrafting = (
  recipeName: string,
  attempts: number,
): ThunkAction<boolean, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    if (
      !canStartSectService(state, 'commissionCrafting') ||
      !Number.isInteger(attempts) ||
      attempts < 1
    ) {
      return false;
    }
    if (!state.inventory.recipes.some((recipe) => recipe.name === recipeName)) {
      return false;
    }
    const recipe = itemMap[recipeName];
    if (
      !recipe ||
      recipe.kind !== 'recipe' ||
      !canRankAccessRealm(state.sect.rank, getSectServiceItemRealm(recipe))
    ) {
      return false;
    }
    const ingredientCosts = recipe.ingredients.map((ingredient) => ({
      name: ingredient.item.name,
      stacks: ingredient.quantity * attempts,
    }));
    if (
      ingredientCosts.some((cost) => {
        const owned = findMatchingItem(cost, state.inventory.items);
        return !owned || owned.stacks < (cost.stacks ?? 1);
      })
    ) {
      return false;
    }
    const favourCost = getCommissionCraftingCost(recipe, attempts);
    if (state.inventory.favour < favourCost) {
      return false;
    }

    dispatch(
      batchEditInventory({
        favour: -favourCost,
        removeItems: ingredientCosts.map(inventoryDesc),
      }),
    );
    dispatch(
      addSectServiceOrder(
        makeCommissionCraftingService(
          nextSectServiceId(state),
          currentSectCalendarStamp(state),
          recipe,
          attempts,
          favourCost,
        ),
      ),
    );
    return true;
  };
};

export const requestSectReforge = (
  item: ItemDesc,
): ThunkAction<boolean, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    if (!canStartSectService(state, 'reforge') || (item.hiddenPotential ?? 0) <= 0) {
      return false;
    }
    const ownedItem = findMatchingItem(item, state.inventory.items);
    if (!ownedItem) {
      return false;
    }
    const fullItem = getFullItem({ ...ownedItem, stacks: 1 });
    if (fullItem.realm === 'any') {
      return false;
    }
    if (!canRankAccessRealm(state.sect.rank, getSectServiceItemRealm(fullItem))) {
      return false;
    }
    const materialCosts = getReforgeMaterialCosts(fullItem, fullItem.realm).map((cost) => ({
      ...cost,
      stacks: Math.max(1, Math.ceil((cost.stacks ?? 0) / 2)),
    }));
    if (
      materialCosts.some((cost) => {
        const owned = findMatchingItem(cost, state.inventory.items);
        return !owned || owned.stacks < (cost.stacks ?? 1);
      })
    ) {
      return false;
    }
    const favourCost = getReforgeServiceCost(fullItem);
    if (state.inventory.favour < favourCost) {
      return false;
    }

    dispatch(
      batchEditInventory({
        favour: -favourCost,
        removeItems: [
          inventoryDesc({ ...ownedItem, stacks: 1 }),
          ...materialCosts.map(inventoryDesc),
        ],
      }),
    );
    dispatch(
      addSectServiceOrder(
        makeReforgeService(
          nextSectServiceId(state),
          currentSectCalendarStamp(state),
          fullItem,
          favourCost,
          materialCosts,
        ),
      ),
    );
    return true;
  };
};

export const collectSectService = (
  serviceId: string,
): ThunkAction<boolean, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    const order = state.sect.services?.find((entry) => entry.id === serviceId);
    if (!order || order.status !== 'ready') {
      return false;
    }

    const collectedItems = getSectServiceCollectionItems(order);
    if (collectedItems.length > 0) dispatch(addItemBatch(collectedItems.map(inventoryDesc)));

    dispatch(
      markSectServiceCollected({
        serviceId,
        collectedAt: currentSectCalendarStamp(state),
      }),
    );
    return true;
  };
};

export const selectSectServices = (state: SectRootState): SectServiceOrder[] =>
  state.sect.services ?? [];

export const selectReadySectServices = (state: SectRootState): SectServiceOrder[] =>
  selectSectServices(state).filter((order) => order.status === 'ready');

export default sectSlice.reducer;
