import { isEventAtEnd } from '../../../screens/event/isEventAtEnd';
import { getEquippedFlames, flameEquipment } from '../../../util/equippedFlames';
import { getCorruptionName } from '../../../util/itemCorruption';
import { Action, PayloadAction, ThunkAction, ThunkDispatch, createSlice } from '@reduxjs/toolkit';
import { RootState } from '../..';
import { locationMap } from '../../../data/locations/locations';
import { getActiveMapEvents } from '../../../util/mapEventUtils';
import { nineMountainSect } from '../../../data/locations/sect/nineMountainSect';
import { Buff } from '../../../types/buff';
import { applyPersistentCombatBuffs } from '../../../util/applyPersistentCombatBuffs';
import { scalePlayerHpFromCombat } from '../../../util/resetPlayerHp';
import { CombatEntity, EnemyEntity, PlayerEntity } from '../../../types/entity';
import { EventStep, GameEvent } from '../../../types/event';
import { getFlags } from '../../../util/getFlags';
import { evalExp } from '../../../util/evalExpNoFloor';
import { getGlobalModFlags } from '../../../util/globalModFlags';
import { GameEventState, HistoryItem } from '../../../types/reduxState';
import { initAuction } from '../auctionSlice';
import { advanceDays, updateCalendar } from '../calendarSlice';
import { breakPartyMember, formParty, updateCharacters } from '../charactersSlice';
import { initCombat } from '../combatSlice';
import { markExploration, setFlags } from '../gameDataSlice';
import { doAddItem, doRemoveItem, updateInventory } from '../inventorySlice';
import { getItemKey, itemsMatch } from '../../../util/itemMatching';
import { getItemMinStacks } from '../../../util/isItemInEquipmentLoadout';
import { recordCompleteEvent, updateMonth } from '../monthSlice';
import { updateMysticalRegion } from '../mysticalRegionSlice';
import { updatePlayer, updatePlayerState } from '../playerSlice';
import { updateQuests } from '../questSlice';
import { clearEventBattle, updateBattleState } from '../battleSlice';
import { initTournament } from '../tournamentSlice';
import { substituteTextVariables } from '../../../util/substituteTextVariables';
import { t } from '../../../util/translation';
import { changeCurrentLocation, completeMapEvent, updateLocations } from '../locationSlice';
import { getExplorationAmount } from '../../../util/getExplorationBonus';
import { LocationMapEvent } from '../../../types/location';
import { updateBreakthrough } from '../breakthroughSlice';
import { doSingleAdvance } from './doSingleAdvance';
import { initDualCultivation } from '../dualCultivationSlice';
import { updateGuildState } from '../guildSlice';
import { updateStoneCutting } from '../stoneCuttingSlice';
import { clearFormationPuzzle, updateFormationPuzzleState } from '../formationPuzzleSlice';
import { setCraftingEventSnapshot } from '../crafting/craftingSlice';
import { getAnalyticsService } from '../../../components/hooks/analytics/AnalyticsService';
import { navigate } from '../screenSlice';
import { formationsSolvedTotal } from '../../../data/flags/unlockFlags';
import {
  cumulativeRewardsForRank,
  placementStepsForRank,
} from '../../../data/tournament/tournamentStanding';
import { isDebugTournament, tournamentConfig } from '../../../data/tournament/configs';
import { modHooksRegistry } from '../../../mod/modHooks';
import { AuctionItem } from '../../../types/auction';
import { Item, ItemDesc } from '../../../types/item';
import { hashEventContent } from '../../../util/hashUtils';
import { cloneDeep } from 'lodash';
import { updateExpedition } from '../expeditionSlice';
import { getPlayerCompanionProgression } from '../../../util/companionProgression';
import { getDismissCooldown } from '../../../util/partySlots';
import { characterMap } from '../../../data/characters/characters';
import { replaceSectState } from '../sectSlice';
import { getSectPromotionRuleByTournamentId } from '../../../data/sect/sectPromotionSchedule';
import {
  getPlayedSectPromotionResult,
  getSectPromotionTournament,
} from '../../../util/sectPromotionTournament';
import { resolveSectPromotionTournament } from '../../../util/sectSimulation';
import { handleAdvanceSectRank } from './stepHandlers/handleAdvanceSectRank';
import { syncAuthoredSectMembers } from '../../../data/sect/sectAuthoredMembers';
import { resolveSectEventDiscipleActors } from '../../../util/sectWorldCharacters';
import { isGameEventQuestStepSatisfied } from '../../../util/eventQuestStepCondition';
import { addMetric, minMetric } from '../../../util/playerMetrics';

/**
 * Copies all fields from source GameEventState to target.
 * Used by both updateState reducer and restoreEventStateFromSnapshot to stay in sync.
 */
const copyGameEventState = (target: GameEventState, source: GameEventState) => {
  target.gameEvent = source.gameEvent;
  target.battleParty = source.battleParty;
  target.eventStepStack = source.eventStepStack;
  target.indexStack = source.indexStack;
  target.textHistory = source.textHistory;
  target.messageGroupDepth = source.messageGroupDepth;
  target.messageGroupStart = source.messageGroupStart;
  target.nextMessageGroupId = source.nextMessageGroupId;
  target.messageGroupAwaitingInteraction = source.messageGroupAwaitingInteraction;
  target.eventBuffs = source.eventBuffs;
  target.locationOverride = source.locationOverride;
  target.flags = source.flags;
  target.sourceQuest = source.sourceQuest;
  target.sourceChamber = source.sourceChamber;
  target.sourceExpedtionTile = source.sourceExpedtionTile;
  target.character = source.character;
  target.poseOverrides = source.poseOverrides;
  target.multiCharacters = source.multiCharacters;
  target.extractSlots = source.extractSlots;
  target.storedStates = source.storedStates;
  target.analyticsToReport = source.analyticsToReport;
  target.teamUpOverride = source.teamUpOverride;
  target.craftingTeamUpOverride = source.craftingTeamUpOverride;
  target.empathyCraftingOverride = source.empathyCraftingOverride;
  target.useLocationbg = source.useLocationbg;
  target.musicOverride = source.musicOverride;
  target.eventHash = source.eventHash;
  target.statusDisplay = source.statusDisplay;
  target.persistentEventLog = source.persistentEventLog;
};

/**
 * Restores the game event state from a snapshot.
 * This is used to protect against index corruption during screen-changing steps
 * (combat, crafting, auction, tournament, dual cultivation, stone cutting).
 * Returns the restored current step, or the original if no snapshot exists.
 */
const restoreEventStateFromSnapshot = (
  state: RootState,
  snapshot: GameEventState | undefined,
  current: EventStep | undefined,
): EventStep | undefined => {
  if (!snapshot) {
    return current;
  }

  copyGameEventState(state.gameEvent, cloneDeep(snapshot));

  // Re-fetch current step from restored state
  const restoredCurrent =
    state.gameEvent.eventStepStack[state.gameEvent.eventStepStack.length - 1]?.[
      state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]
    ];

  return restoredCurrent ?? current;
};

const eventSlice = createSlice({
  name: 'event',
  initialState: {
    gameEvent: undefined,
    eventStepStack: [],
    indexStack: [],
    textHistory: [],
    messageGroupDepth: 0,
    nextMessageGroupId: 0,
    messageGroupAwaitingInteraction: false,
    eventBuffs: [],
    locationOverride: undefined,
    flags: {},
    sourceQuest: undefined,
    sourceChamber: undefined,
    character: undefined,
    multiCharacters: undefined,
    extractSlots: undefined,
    storedStates: {},
    analyticsToReport: [],
    teamUpOverride: undefined,
    craftingTeamUpOverride: undefined,
    empathyCraftingOverride: undefined,
    useLocationbg: undefined,
    musicOverride: undefined,
    eventHash: undefined,
    statusDisplay: undefined,
    persistentEventLog: [],
    whereExploring: undefined,
  } as GameEventState,
  reducers: {
    initEvent: (
      state,
      payload: PayloadAction<{
        player: PlayerEntity;
        gameEvent: GameEvent;
        quest?: { name: string; index: number };
        chamber?: string;
        eventFlags?: Record<string, number>;
        expeditionTile?: string;
        whereExploring?: string;
      }>,
    ) => {
      if (state.gameEvent) {
        const service = getAnalyticsService();
        if (service) {
          service.track('error:eventOverrideError', {
            props: {
              current: JSON.stringify(state.gameEvent.steps[0]).substring(0, 160),
              new: JSON.stringify(payload.payload.gameEvent.steps[0]).substring(0, 160),
            },
          });
        }
        return;
      }

      state.eventBuffs = [];
      state.gameEvent = payload.payload.gameEvent;
      state.battleParty = undefined;
      state.eventStepStack = [[...state.gameEvent.steps]];
      state.indexStack = [-1];
      state.textHistory = [];
      state.messageGroupDepth = 0;
      state.messageGroupStart = undefined;
      state.nextMessageGroupId = 0;
      state.messageGroupAwaitingInteraction = false;
      state.locationOverride = undefined;
      state.teamUpOverride = undefined;
      state.craftingTeamUpOverride = undefined;
      state.empathyCraftingOverride = undefined;
      state.character = payload.payload.gameEvent.character;
      state.poseOverrides = undefined;
      state.multiCharacters = undefined;
      state.extractSlots = undefined;
      state.flags = {};
      state.sourceQuest = payload.payload.quest;
      state.sourceChamber = payload.payload.chamber;
      state.sourceExpedtionTile = payload.payload.expeditionTile;
      state.whereExploring = payload.payload.whereExploring;
      state.storedStates = {};
      state.analyticsToReport = [];
      state.useLocationbg = undefined;
      state.musicOverride = undefined;
      state.statusDisplay = undefined;
      // Compute event hash for skip seen dialogue feature
      state.eventHash = hashEventContent(payload.payload.gameEvent.steps);
      state.flags = payload.payload.eventFlags ?? {};
    },
    updateState: (state, payload: PayloadAction<GameEventState>) => {
      copyGameEventState(state, payload.payload);
    },
    endEvent: (
      state,
      payload: PayloadAction<
        { year: number; month: number; day: number; historyLimit?: number } | undefined
      >,
    ) => {
      if (state.textHistory.length > 0 && payload.payload) {
        const entry = {
          year: payload.payload.year,
          month: payload.payload.month,
          day: payload.payload.day,
          history: [...state.textHistory],
        };
        const limit = payload.payload.historyLimit ?? 20;
        state.persistentEventLog = [entry, ...(state.persistentEventLog ?? [])].slice(0, limit);
      }
      state.gameEvent = undefined;
      state.battleParty = undefined;
      state.eventStepStack = [];
      state.indexStack = [];
      state.textHistory = [];
      state.messageGroupDepth = 0;
      state.messageGroupStart = undefined;
      state.nextMessageGroupId = 0;
      state.messageGroupAwaitingInteraction = false;
      state.eventBuffs = [];
      state.locationOverride = undefined;
      state.flags = {};
      state.sourceQuest = undefined;
      state.sourceChamber = undefined;
      state.sourceExpedtionTile = undefined;
      state.whereExploring = undefined;
      state.character = undefined;
      state.poseOverrides = undefined;
      state.multiCharacters = undefined;
      state.extractSlots = undefined;
      state.storedStates = {};
      state.analyticsToReport = [];
      state.teamUpOverride = undefined;
      state.craftingTeamUpOverride = undefined;
      state.empathyCraftingOverride = undefined;
      state.useLocationbg = undefined;
      state.musicOverride = undefined;
      state.eventHash = undefined;
      state.statusDisplay = undefined;
    },
    appendToHistory: (state, payload: PayloadAction<HistoryItem>) => {
      state.textHistory = [...state.textHistory, payload.payload];
    },
    setEventBuffs: (state, payload: PayloadAction<Buff[]>) => {
      state.eventBuffs = payload.payload;
    },
  },
});

export const { initEvent, updateState, appendToHistory, setEventBuffs } = eventSlice.actions;

const cloneState = (state: RootState): RootState => {
  const fullState = { ...state };
  fullState.gameData = { ...fullState.gameData };
  fullState.combat = { ...fullState.combat };
  fullState.crafting = { ...fullState.crafting };
  fullState.inventory = { ...fullState.inventory };
  fullState.inventory.items = fullState.inventory.items.map((item) => ({ ...item }));
  fullState.inventory.storage = (fullState.inventory.storage ?? []).map((item) => ({ ...item }));
  fullState.inventory.favoritedItems = [...(fullState.inventory.favoritedItems ?? [])];
  fullState.inventory.favoritedSellItems = [...(fullState.inventory.favoritedSellItems ?? [])];
  fullState.quests = { ...fullState.quests };
  fullState.player = { ...fullState.player };
  fullState.gameEvent = { ...fullState.gameEvent };
  fullState.calendar = { ...fullState.calendar };
  fullState.month = { ...fullState.month };
  fullState.characters = { ...fullState.characters };
  fullState.auction = { ...fullState.auction };
  fullState.mysticalRegion = { ...fullState.mysticalRegion };
  fullState.expedition = { ...fullState.expedition };
  fullState.tournament = { ...fullState.tournament };
  fullState.location = { ...fullState.location };
  fullState.breakthrough = { ...fullState.breakthrough };
  if (fullState.breakthrough.lifeFlourishing) {
    fullState.breakthrough.lifeFlourishing = {
      ...fullState.breakthrough.lifeFlourishing,
      manifestation: fullState.breakthrough.lifeFlourishing.manifestation
        ? { ...fullState.breakthrough.lifeFlourishing.manifestation }
        : undefined,
    };
  }
  fullState.screen = { ...fullState.screen };
  fullState.dualCultivation = { ...fullState.dualCultivation };
  fullState.guild = { ...fullState.guild };
  fullState.stoneCutting = { ...fullState.stoneCutting };
  fullState.formationPuzzle = { ...fullState.formationPuzzle };
  fullState.formationPuzzle.placements = [...fullState.formationPuzzle.placements];

  fullState.gameEvent.textHistory = fullState.gameEvent.textHistory.map((item) => ({ ...item }));
  fullState.gameEvent.eventStepStack = [...fullState.gameEvent.eventStepStack];
  fullState.gameEvent.indexStack = [...fullState.gameEvent.indexStack];

  return fullState;
};

const getCurrentStep = (fullState: RootState): EventStep | undefined => {
  if (
    fullState.gameEvent.eventStepStack.length === 0 ||
    fullState.gameEvent.indexStack.length === 0
  ) {
    return undefined;
  }

  return fullState.gameEvent.eventStepStack[fullState.gameEvent.eventStepStack.length - 1][
    fullState.gameEvent.indexStack[fullState.gameEvent.indexStack.length - 1]
  ];
};

let advanceLatch = false;

const processAdvance = (
  dispatch: ThunkDispatch<RootState, unknown, Action<string>>,
  getState: () => RootState,
  mutateState: (state: RootState, current: EventStep) => void,
  advanceCursor = true,
) => {
  if (advanceLatch) {
    const service = getAnalyticsService();
    if (service) {
      service.track('error:eventDoubleAdvanceError', {});
    }
    throw new Error('Advance already in progress!');
  }
  advanceLatch = true;

  try {
    let fullState = cloneState(getState());
    const initialBattles = fullState.battles;
    const initialSectState = fullState.sect;
    const initialSectRank = fullState.sect.rank;
    const initialGlobalFlags = fullState.gameData.flags;
    const initialMonthEarnings = fullState.month.spiritStones;
    const startLocation = fullState.location.current;
    const startDay = fullState.calendar.day;
    const startScreen = fullState.screen.screen;

    const current = getCurrentStep(fullState)!;

    const resumeGroupedInteraction = fullState.gameEvent.messageGroupAwaitingInteraction;
    if (resumeGroupedInteraction) {
      fullState.gameEvent.messageGroupAwaitingInteraction = false;
    } else if (advanceCursor) {
      fullState.gameEvent.indexStack[fullState.gameEvent.indexStack.length - 1]++;
    }

    mutateState(fullState, current);

    doSingleAdvance(fullState);

    const next = getCurrentStep(fullState);
    if (
      !fullState.gameEvent.messageGroupAwaitingInteraction &&
      next &&
      !(
        next.kind === 'combat' ||
        next.kind === 'battle' ||
        next.kind === 'crafting' ||
        next.kind === 'tradeWithCharacter' ||
        next.kind === 'addToExtracted' ||
        next.kind === 'fightCharacter' ||
        next.kind === 'craftWithCharacter' ||
        next.kind === 'dualCultivation' ||
        next.kind === 'tournament' ||
        next.kind === 'choice' ||
        next.kind === 'stoneCutting' ||
        next.kind === 'formationPuzzle' ||
        next.kind === 'auction' ||
        next.kind === 'giveItem' ||
        next.kind === 'raiseHiddenPotential' ||
        next.kind === 'studyItem' ||
        next.kind === 'oreExtractor' ||
        next.kind === 'addFollower'
      )
    ) {
      const cloned = cloneState(fullState);
      cloned.gameEvent.indexStack[cloned.gameEvent.indexStack.length - 1]++;
      doSingleAdvance(cloned, 'lookahead');

      const newNext = getCurrentStep(cloned);
      if (!newNext || newNext?.kind === 'choice') {
        fullState = cloned;
      }
    }

    let sectMembersChanged = false;
    if (fullState.gameData.flags !== initialGlobalFlags) {
      const sectBeforeSync = fullState.sect;
      fullState.sect = {
        ...sectBeforeSync,
        authoredMembers: [...(sectBeforeSync.authoredMembers ?? [])],
      };
      sectMembersChanged = syncAuthoredSectMembers(
        fullState.sect,
        {
          year: fullState.calendar.year,
          month: fullState.calendar.month,
          day: fullState.calendar.day,
        },
        fullState.gameData.flags,
      );
    }

    // An active event with neither a current step nor any rendered history is
    // corrupt transient state, not a successful terminal event. Never publish
    // it: the UI would render an empty dialogue with a Return action and could
    // complete an attached quest without running it (#8753).
    if (
      fullState.gameEvent.gameEvent &&
      fullState.gameEvent.eventStepStack.length === 0 &&
      fullState.gameEvent.textHistory.length === 0
    ) {
      console.error('Refusing to publish an active event with no steps and no history');
      dispatch(eventSlice.actions.endEvent());
      return;
    }

    const upcomingStep = getCurrentStep(fullState);

    if (
      !fullState.gameEvent.messageGroupAwaitingInteraction &&
      (upcomingStep?.kind === 'combat' || upcomingStep?.kind === 'fightCharacter') &&
      fullState.combat.playerState
    ) {
      const locationName =
        fullState.gameEvent.locationOverride ??
        fullState.gameEvent.gameEvent?.location ??
        fullState.location.current;
      const location = locationMap[locationName];
      fullState.combat.background = location?.image ?? nineMountainSect.image;
      fullState.combat.screenEffect = location?.screenEffect ?? 'dust';
      fullState.combat.breakthrough = fullState.breakthrough;
      dispatch(initCombat(fullState.combat));
    }
    if (
      !fullState.gameEvent.messageGroupAwaitingInteraction &&
      upcomingStep?.kind === 'auction' &&
      fullState.auction.auction
    ) {
      dispatch(
        initAuction({
          auction: fullState.auction.auction,
          playerFunds: fullState.inventory.money,
          eventStateSnapshot: fullState.auction.eventStateSnapshot,
        }),
      );
      // Don't call initAuctionItem here - let the player sell dialog handle it
    }
    if (fullState.mysticalRegion.key) {
      dispatch(updateMysticalRegion(fullState.mysticalRegion));
    }
    if (fullState.expedition.name) {
      // Only forward the snapshot if it still has a resolvable current tile.
      // A transient snapshot taken between cleanup and init could carry an
      // undefined `current`, which the slice's updateExpedition reducer would
      // have to repair. Since the slice now normalizes per-field, an empty
      // payload is safe, but skipping the dispatch keeps the dispatched action
      // log small and avoids an unnecessary re-render of expedition consumers.
      if (fullState.expedition.current?.key) {
        dispatch(updateExpedition(fullState.expedition));
      }
    }
    if (
      !fullState.gameEvent.messageGroupAwaitingInteraction &&
      upcomingStep?.kind === 'tournament' &&
      fullState.tournament.tournamentId !== undefined
    ) {
      dispatch(
        initTournament({
          tournamentId: fullState.tournament.tournamentId,
          seed: fullState.tournament.seed ?? 0,
          characterFighters: fullState.tournament.characterFighters,
          sectPromotionYear: fullState.tournament.sectPromotionYear,
          eventStateSnapshot: fullState.tournament.eventStateSnapshot,
        }),
      );
    }
    if (
      !fullState.gameEvent.messageGroupAwaitingInteraction &&
      upcomingStep?.kind === 'dualCultivation' &&
      fullState.dualCultivation.partner?.character
    ) {
      dispatch(
        initDualCultivation({
          character: fullState.dualCultivation.partner.character,
          traits: fullState.dualCultivation.partner.traits,
          satisfactionMultiplier: getPlayerCompanionProgression(
            fullState.player.player,
            fullState.breakthrough,
          ).aidMultiplier,
          eventStateSnapshot: fullState.dualCultivation.eventStateSnapshot,
        }),
      );
    }
    if (
      !fullState.gameEvent.messageGroupAwaitingInteraction &&
      upcomingStep?.kind === 'stoneCutting' &&
      fullState.stoneCutting.isCutting
    ) {
      dispatch(updateStoneCutting(fullState.stoneCutting));
    }
    if (
      (!fullState.formationPuzzle.active || !fullState.gameEvent.messageGroupAwaitingInteraction) &&
      fullState.formationPuzzle.active !== getState().formationPuzzle.active
    ) {
      dispatch(updateFormationPuzzleState(fullState.formationPuzzle));
    }
    if (
      !fullState.gameEvent.messageGroupAwaitingInteraction &&
      upcomingStep?.kind === 'crafting' &&
      fullState.crafting.eventStateSnapshot
    ) {
      dispatch(setCraftingEventSnapshot(fullState.crafting.eventStateSnapshot));
    }

    const endDay = fullState.calendar.day;
    fullState.calendar.day = startDay;

    dispatch(updateState(fullState.gameEvent));
    if (fullState.battles !== initialBattles) dispatch(updateBattleState(fullState.battles));
    dispatch(setFlags(fullState.gameData.flags));
    dispatch({
      ...updateInventory(fullState.inventory),
      meta: { spiritStonesEarned: fullState.month.spiritStones - initialMonthEarnings },
    });
    dispatch(updateQuests(fullState.quests));
    dispatch(updatePlayerState(fullState.player));
    dispatch(updatePlayer(fullState.player.player));
    dispatch(updateCalendar(fullState.calendar));
    dispatch(updateCharacters(fullState.characters));
    dispatch(updateMonth(fullState.month));
    dispatch(updateBreakthrough(fullState.breakthrough));
    dispatch(updateLocations(fullState.location));
    dispatch(updateGuildState(fullState.guild));
    if (
      sectMembersChanged ||
      fullState.sect !== initialSectState ||
      fullState.sect.rank !== initialSectRank
    ) {
      dispatch(replaceSectState(fullState.sect));
    }

    if (fullState.location.current !== startLocation) {
      dispatch(changeCurrentLocation(fullState.location.current));
    }

    if (endDay !== startDay) {
      dispatch(advanceDays(endDay - startDay));
    }

    if (fullState.screen.screen !== startScreen) {
      dispatch(navigate(fullState.screen.screen));
    }
    return true;
  } finally {
    advanceLatch = false;
  }
};

/** Resume exactly the battle step captured before preparation, including nested choice branches. */
export const completeBattle = (): ThunkAction<boolean, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const battles = getState().battles;
    const snapshot = battles.eventStateSnapshot;
    const current = snapshot?.eventStepStack.at(-1)?.[snapshot.indexStack.at(-1) ?? 0];
    if (!snapshot || current?.kind !== 'battle') return false;
    const result = battles.active?.settled ? battles.active.result : undefined;
    if (!result) return false;
    const victory = result?.outcome === 'victory';
    processAdvance(dispatch, getState, (state, step) => {
      const restored = restoreEventStateFromSnapshot(state, snapshot, step);
      if (restored?.kind !== 'battle') return;
      state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]++;
      const branch = victory ? restored.victory : restored.defeat;
      if (branch.length) {
        state.gameEvent.eventStepStack.push([...branch]);
        state.gameEvent.indexStack.push(0);
      }
    });
    // A branch may immediately start another battle. Preserve that new suspension.
    if (getState().battles.eventStateSnapshot === snapshot) dispatch(clearEventBattle());
    return true;
  };
};

export const completeCombat = (
  victory: boolean,
  playerCombatState: CombatEntity,
  foughtEnemies: EnemyEntity[],
  droppedItems: Item[],
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    processAdvance(dispatch, getState, (state, current) => {
      if (state.combat.eventStateSnapshot) {
        // Restore event state from snapshot taken when combat started
        const snapshot = state.combat.eventStateSnapshot;
        current = restoreEventStateFromSnapshot(state, snapshot, current)!;
      }

      if (playerCombatState.entityType === 'Player') {
        const isSpar =
          (current?.kind === 'fightCharacter' || current?.kind === 'combat') && current.isSpar;
        const restoreHpOnDefeat = current?.kind === 'fightCharacter' && current.restoreHpOnDefeat;
        if (isSpar || (!victory && restoreHpOnDefeat)) {
          // Combat damage is still confined to playerCombatState. Only carry over droplet use.
          state.player.player = {
            ...state.player.player,
            qiDroplets: Math.max(0, playerCombatState.stats.qiDroplets),
          };
        } else {
          // Scale combat HP back into out-of-combat space rather than copying
          // the raw combat HP across. Combat-only buffs (e.g. the "Vast Health"
          // +20% maxhp pillar shard) raise the in-combat max HP and can heal the
          // player above the raw out-of-combat max; writing that value straight
          // back left player.hp above the OOC ceiling, so the bottom HP bar
          // rendered current > max and overflowed its bounds. Mirrors the
          // non-event combat exit in VictoryDialog (issue #6583).
          const scaledPlayer = { ...state.player.player };
          scalePlayerHpFromCombat(
            scaledPlayer,
            state.characters,
            state.breakthrough,
            playerCombatState.stats.hp,
            playerCombatState.stats.maxhp,
          );
          state.player.player = {
            ...scaledPlayer,
            qiDroplets: Math.max(0, playerCombatState.stats.qiDroplets),
            injured: (!victory && scaledPlayer.hp === 1) || playerCombatState.stats.hp <= 0,
          };
        }
        state.player.player = applyPersistentCombatBuffs(
          state.player.player,
          playerCombatState.buffs ?? [],
        );
      }

      if (current?.kind !== 'combat' && current?.kind !== 'fightCharacter') {
        const service = getAnalyticsService();
        if (service) {
          service.track('error:eventError', {
            props: {
              error: 'Expected combat but got ' + current?.kind,
              current: current ? JSON.stringify(current).substring(0, 160) : 'undefined',
              hadSnapshot: !!state.combat.eventStateSnapshot,
            },
          });
        }
        state.gameEvent.textHistory.push({
          text: t(
            '&gt; <i style="color: red">Error! Expected \'combat\' but got {conditional_value}</i>',
            { conditional_value: current ? JSON.stringify(current) : 'undefined' },
          ),
          sfx: 'Text',
        });
        console.error('Expected combat but got', current);
        return;
      }

      // Apply mod hooks
      let gameFlags: Record<string, number> | undefined;
      const getCombatFlags = () => (gameFlags ??= getFlags(state, getGlobalModFlags()));
      const hooks = modHooksRegistry.getHooks();
      const injectedSteps: EventStep[] = [];
      hooks.onCompleteCombat.forEach((interceptor) => {
        const steps = interceptor(
          current,
          victory,
          playerCombatState,
          foughtEnemies,
          droppedItems,
          getCombatFlags(),
        );
        if (steps && steps.length > 0) {
          injectedSteps.push(...steps);
        }
      });

      if (victory && droppedItems.length > 0) {
        hooks.onLootDrop.forEach((interceptor) => {
          try {
            interceptor(droppedItems, getCombatFlags());
          } catch (e) {
            console.error('[Mod API] onLootDrop hook error:', e);
          }
        });
      }

      if (victory) {
        injectedSteps.push(...current.victory);
      } else {
        injectedSteps.push(...current.defeat);
      }

      state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]++;

      if (injectedSteps.length > 0) {
        state.gameEvent.eventStepStack.push([...injectedSteps]);
        state.gameEvent.indexStack.push(0);
      }
    });
  };
};

export const completeTournament = (
  tournamentState: 'victory' | 'second' | 'defeat',
  opts?: { placement?: number },
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const tournament = getState().tournament;
    const rule =
      tournament.tournamentId && getSectPromotionRuleByTournamentId(tournament.tournamentId);
    if (rule) {
      const card = getSectPromotionTournament(
        getState().sect,
        rule.tournamentId,
        tournament.sectPromotionYear ?? getState().calendar.year,
      );
      if (
        !card ||
        !getPlayedSectPromotionResult(
          card,
          rule,
          tournament.previousRounds,
          tournament.thirdPlaceRound,
        )
      )
        return;
    }
    let finish: { id: string; placement?: number } | undefined;
    const committed = processAdvance(dispatch, getState, (state, current) => {
      if (state.tournament.eventStateSnapshot) {
        // Restore event state from snapshot taken when tournament started
        const snapshot = state.tournament.eventStateSnapshot;
        current = restoreEventStateFromSnapshot(state, snapshot, current)!;
      }

      if (current?.kind !== 'tournament') {
        const service = getAnalyticsService();
        if (service) {
          service.track('error:eventError', {
            props: {
              error: 'Expected tournament but got ' + current?.kind,
              current: current ? JSON.stringify(current).substring(0, 160) : 'undefined',
            },
          });
        }
        state.gameEvent.textHistory.push({
          text: t(
            '&gt; <i style="color: red">Error! Expected \'tournament\' but got {conditional_value}</i>',
            { conditional_value: current ? JSON.stringify(current) : 'undefined' },
          ),
          sfx: 'Text',
        });
        console.error('Expected tournament but got', current);
        return;
      }

      let placement = opts?.placement;
      const promotionRule = getSectPromotionRuleByTournamentId(current.tournamentId);
      if (promotionRule) {
        state.sect = structuredClone(state.sect);
        const card = getSectPromotionTournament(
          state.sect,
          current.tournamentId,
          state.tournament.sectPromotionYear ?? state.calendar.year,
        );
        const result =
          card &&
          getPlayedSectPromotionResult(
            card,
            promotionRule,
            state.tournament.previousRounds,
            state.tournament.thirdPlaceRound,
          );
        if (!card || !result) return;
        placement = result.placement;
        tournamentState = placement === 1 ? 'victory' : placement === 2 ? 'second' : 'defeat';
        resolveSectPromotionTournament(state.sect, card, state.calendar, {
          promotedMemberIds: result.promotedMemberIds,
          playerParticipated: true,
          playerPlacement: placement,
        });
        if (placement <= promotionRule.maximumPromotions) {
          handleAdvanceSectRank(state, {
            kind: 'advanceSectRank',
            from: promotionRule.from,
            to: promotionRule.to,
          });
        }
      }

      finish = { id: current.tournamentId, placement };

      // Apply mod hooks
      const gameFlags = getFlags(state, getGlobalModFlags());
      const hooks = modHooksRegistry.getHooks();
      const injectedSteps: EventStep[] = [];
      hooks.onCompleteTournament.forEach((interceptor) => {
        const steps = interceptor(current, tournamentState, gameFlags);
        if (steps && steps.length > 0) {
          injectedSteps.push(...steps);
        }
      });

      state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]++;

      if (tournamentState === 'victory') {
        injectedSteps.push(...current.victory);
      } else if (tournamentState === 'second' && current.secondPlace) {
        injectedSteps.push(...current.secondPlace);
      } else {
        injectedSteps.push(...current.defeat);
      }

      // Placement rewards: every tier the player's final placement qualifies for, paid on a win
      // or a loss (a champion at rank 1 collects them all). The outcome plays first, then rewards,
      // then any authored placement consequence such as a promotion ceremony.
      const rewards = tournamentConfig(current.tournamentId)?.rewards;
      if (placement !== undefined && rewards) {
        // One payout, not one per tier: the purses are summed and an item appearing on several
        // tiers arrives as a single stack, so a champion is handed their whole haul in one go
        // rather than walked through the same prizes four times over.
        const haul = cumulativeRewardsForRank(placement, rewards);
        if (haul.money > 0 || haul.favour > 0 || haul.items.length > 0) {
          injectedSteps.push({
            kind: 'text',
            text: 'The tournament stewards record your final placement and present the rewards you earned.',
          });
          if (haul.money > 0) {
            injectedSteps.push({ kind: 'money', amount: String(haul.money) });
          }
          if (haul.favour > 0) {
            injectedSteps.push({ kind: 'favour', amount: String(haul.favour) });
          }
          if (haul.items.length > 0) {
            injectedSteps.push({
              kind: 'addMultipleItem',
              items: haul.items.map((item) => ({
                item: { name: item.name },
                amount: String(item.stacks ?? 1),
              })),
            });
          }
        }
      }

      // Rank consequences such as a promotion ceremony happen only after the
      // completed bracket's placement rewards have been handed over.
      injectedSteps.push(...placementStepsForRank(placement, current.placementBranches));

      if (injectedSteps.length > 0) {
        state.gameEvent.eventStepStack.push([...injectedSteps]);
        state.gameEvent.indexStack.push(0);
      }
    });
    if (committed && finish && !isDebugTournament(finish.id)) {
      addMetric(`tournamentResults/${finish.id}/${tournamentState}`);
      if (finish.placement !== undefined)
        minMetric('bestTournamentPlacement/' + finish.id, finish.placement);
    }
  };
};

export const completeDualCultivation = (
  success: boolean,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    processAdvance(dispatch, getState, (state, current) => {
      if (state.dualCultivation.eventStateSnapshot) {
        // Restore event state from snapshot taken when dual cultivation started
        const snapshot = state.dualCultivation.eventStateSnapshot;
        current = restoreEventStateFromSnapshot(state, snapshot, current)!;
      }

      if (current?.kind !== 'dualCultivation') {
        const service = getAnalyticsService();
        if (service) {
          service.track('error:eventError', {
            props: {
              error: 'Expected dualCultivation but got ' + current?.kind,
              current: current ? JSON.stringify(current).substring(0, 160) : 'undefined',
            },
          });
        }
        state.gameEvent.textHistory.push({
          text: t(
            '&gt; <i style="color: red">Error! Expected \'dualCultivation\' but got {conditional_value}</i>',
            { conditional_value: current ? JSON.stringify(current) : 'undefined' },
          ),
          sfx: 'Text',
        });
        console.error('Expected dualCultivation but got', current);
        return;
      }

      // Apply mod hooks
      const gameFlags = getFlags(state, getGlobalModFlags());
      const hooks = modHooksRegistry.getHooks();
      const injectedSteps: EventStep[] = [];
      hooks.onCompleteDualCultivation.forEach((interceptor) => {
        const steps = interceptor(current, success, gameFlags);
        if (steps && steps.length > 0) {
          injectedSteps.push(...steps);
        }
      });

      if (success) {
        injectedSteps.push(...current.success);
      } else {
        injectedSteps.push(...current.failure);
      }

      state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]++;

      if (injectedSteps.length > 0) {
        state.gameEvent.eventStepStack.push([...injectedSteps]);
        state.gameEvent.indexStack.push(0);
      }
    });
  };
};

export const completeCrafting = (
  craftState: 'sublime' | 'perfect' | 'basic' | 'failed',
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    processAdvance(dispatch, getState, (state, current) => {
      if (state.crafting.eventStateSnapshot) {
        // Restore event state from snapshot taken when crafting started
        const snapshot = state.crafting.eventStateSnapshot;
        current = restoreEventStateFromSnapshot(state, snapshot, current)!;
      }

      if (current?.kind !== 'crafting') {
        const service = getAnalyticsService();
        if (service) {
          service.track('error:eventError', {
            props: {
              error: 'Expected crafting but got ' + current?.kind,
              current: current ? JSON.stringify(current).substring(0, 160) : 'undefined',
            },
          });
        }
        state.gameEvent.textHistory.push({
          text: t(
            '&gt; <i style="color: red">Error! Expected \'crafting\' but got {conditional_value}</i>',
            { conditional_value: current ? JSON.stringify(current) : 'undefined' },
          ),
          sfx: 'Text',
        });
        console.error('Expected crafting but got', current);
        return;
      }

      // Apply mod hooks
      const gameFlags = getFlags(state, getGlobalModFlags());
      const hooks = modHooksRegistry.getHooks();
      const injectedSteps: EventStep[] = [];
      hooks.onCompleteCrafting.forEach((interceptor) => {
        const steps = interceptor(current, state.crafting.craftResult, gameFlags);
        if (steps && steps.length > 0) {
          injectedSteps.push(...steps);
        }
      });

      // A custom threshold is scored on the quality the piece reached. A commission
      // can also require the Sublime tier, regardless of bonus quality on other results.
      const custom = current.customThreshold;
      const qualityTiers = state.crafting.craftResult?.qualityTiers ?? 0;

      if (
        custom &&
        custom.steps.length > 0 &&
        craftState !== 'failed' &&
        (!custom.requiresSublime || craftState === 'sublime') &&
        qualityTiers >= custom.threshold
      ) {
        injectedSteps.push(...custom.steps);
      } else if (craftState === 'sublime') {
        if (current.sublime && current.sublime.length > 0) {
          injectedSteps.push(...current.sublime);
        } else if (current.perfect.length > 0) {
          injectedSteps.push(...current.perfect);
        }
      } else if (craftState === 'perfect') {
        if (current.perfect.length > 0) {
          injectedSteps.push(...current.perfect);
        }
      } else if (craftState === 'basic') {
        if (current.basic.length > 0) {
          injectedSteps.push(...current.basic);
        }
      } else if (craftState === 'failed') {
        if (current.failed.length > 0) {
          injectedSteps.push(...current.failed);
        }
      }

      state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]++;

      if (injectedSteps.length > 0) {
        state.gameEvent.eventStepStack.push([...injectedSteps]);
        state.gameEvent.indexStack.push(0);
      }
    });
  };
};

export const completeAuction = (
  itemsBought: AuctionItem[] = [],
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    processAdvance(dispatch, getState, (state, current) => {
      // Restore event state from snapshot taken when auction started

      if (state.auction.eventStateSnapshot) {
        const snapshot = state.auction.eventStateSnapshot;
        current = restoreEventStateFromSnapshot(state, snapshot, current)!;
      }

      if (current?.kind !== 'auction') {
        const service = getAnalyticsService();
        if (service) {
          service.track('error:eventError', {
            props: {
              error: 'Expected auction but got ' + current?.kind,
              current: current ? JSON.stringify(current).substring(0, 160) : 'undefined',
            },
          });
        }
        state.gameEvent.textHistory.push({
          text: t(
            '&gt; <i style="color: red">Error! Expected \'auction\' but got {conditional_value}</i>',
            { conditional_value: current ? JSON.stringify(current) : 'undefined' },
          ),
          sfx: 'Text',
        });
        console.error('Expected auction but got', current);
        return;
      }

      // Apply mod hooks
      const gameFlags = getFlags(state, getGlobalModFlags());

      const hooks = modHooksRegistry.getHooks();
      const injectedSteps: EventStep[] = [];
      hooks.onCompleteAuction.forEach((interceptor) => {
        const steps = interceptor(current, itemsBought, gameFlags);
        if (steps && steps.length > 0) {
          injectedSteps.push(...steps);
        }
      });

      state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]++;

      if (injectedSteps.length > 0) {
        state.gameEvent.eventStepStack.push([...injectedSteps]);
        state.gameEvent.indexStack.push(0);
      }
    });
  };
};

export const completeStoneCutting = (): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    processAdvance(dispatch, getState, (state, current) => {
      if (state.stoneCutting.eventStateSnapshot) {
        // Restore event state from snapshot taken when stone cutting started
        const snapshot = state.stoneCutting.eventStateSnapshot;
        current = restoreEventStateFromSnapshot(state, snapshot, current)!;
      }

      if (current?.kind !== 'stoneCutting') {
        const service = getAnalyticsService();
        if (service) {
          service.track('error:eventError', {
            props: {
              error: 'Expected stoneCutting but got ' + current?.kind,
              current: current ? JSON.stringify(current).substring(0, 160) : 'undefined',
            },
          });
        }
        state.gameEvent.textHistory.push({
          text: t(
            '&gt; <i style="color: red">Error! Expected \'stoneCutting\' but got {conditional_value}</i>',
            { conditional_value: current ? JSON.stringify(current) : 'undefined' },
          ),
          sfx: 'Text',
        });
        console.error('Expected stoneCutting but got', current);
        return;
      }

      // Apply mod hooks
      const gameFlags = getFlags(state, getGlobalModFlags());
      const hooks = modHooksRegistry.getHooks();
      const injectedSteps: EventStep[] = [];
      hooks.onCompleteStoneCutting.forEach((interceptor) => {
        const steps = interceptor(current, gameFlags);
        if (steps && steps.length > 0) {
          injectedSteps.push(...steps);
        }
      });

      state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]++;

      if (injectedSteps.length > 0) {
        state.gameEvent.eventStepStack.push([...injectedSteps]);
        state.gameEvent.indexStack.push(0);
      }
    });
  };
};

export const resolveFormationPuzzle = (
  outcome: 'success' | 'failure',
  snapshot: GameEventState | undefined,
  resultFlags: Record<string, number>,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    let puzzle: string | undefined;
    const committed = processAdvance(dispatch, getState, (state, current) => {
      const step = restoreEventStateFromSnapshot(state, snapshot, current);
      if (step?.kind !== 'formationPuzzle') throw new Error('Expected an active formation puzzle');
      puzzle = step.flagPrefix;
      clearFormationPuzzle(state.formationPuzzle);
      state.gameEvent.flags = { ...state.gameEvent.flags, ...resultFlags };

      // Track non-tutorial formation solves so content can gate on how many
      // formations the player has completed (e.g. the Inscribed Patterns unlock).
      if (outcome === 'success' && !step.isTutorial) {
        state.gameData.flags = { ...state.gameData.flags };
        state.gameData.flags[formationsSolvedTotal] =
          (state.gameData.flags[formationsSolvedTotal] ?? 0) + 1;
      }

      const branch = outcome === 'success' ? step.success : step.failure;

      if (snapshot) state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]++;

      if (branch.length > 0) {
        state.gameEvent.eventStepStack.push([...branch]);
        state.gameEvent.indexStack.push(0);
      }
    });
    if (committed && puzzle) addMetric(`formationPuzzleOutcomes/${puzzle}/${outcome}`);
  };
};

export const completeFormationPuzzle = (
  outcome: 'success' | 'failure',
  energyByGlyph: Record<string, number>,
  countByGlyph: Record<string, number>,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    const snapshot = state.formationPuzzle.eventStateSnapshot;
    const step = snapshot
      ? snapshot.eventStepStack.at(-1)?.[snapshot.indexStack.at(-1) ?? 0]
      : getCurrentStep(state);
    if (step?.kind !== 'formationPuzzle') return;
    const resultFlags: Record<string, number> = {};
    for (const [glyph, energy] of Object.entries(energyByGlyph)) {
      resultFlags[`${step.flagPrefix}_${glyph}`] = energy;
    }
    for (const [glyph, count] of Object.entries(countByGlyph)) {
      resultFlags[`${step.flagPrefix}_${glyph}_count`] = count;
    }
    dispatch(resolveFormationPuzzle(outcome, snapshot, resultFlags));
  };
};

export const completeGiveItem = (
  itemName: string,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    processAdvance(dispatch, getState, (state, current) => {
      if (current?.kind !== 'giveItem') {
        const service = getAnalyticsService();
        if (service) {
          service.track('error:eventError', {
            props: {
              error: 'Expected giveItem but got ' + current?.kind,
              current: current ? JSON.stringify(current).substring(0, 160) : 'undefined',
            },
          });
        }
        state.gameEvent.textHistory.push({
          text: t(
            '&gt; <i style="color: red">Error! Expected \'giveItem\' but got {conditional_value}</i>',
            { conditional_value: current ? JSON.stringify(current) : 'undefined' },
          ),
          sfx: 'Text',
        });
        console.error('Expected giveItem but got', current);
        return;
      }

      const branch = current.branches.find((e) => e.item === itemName);

      if (branch) {
        state.gameEvent.textHistory.push({
          text: `&gt; <i style="color: grey">${t('Selected {itemName}', { itemName: itemName })}</i>`,
          sfx: 'Text',
        });
        state.gameEvent.eventStepStack.push([...branch.children]);
        state.gameEvent.indexStack.push(0);
      } else {
        state.gameEvent.textHistory.push({
          text: `&gt; <i style="color: grey">${t('Cancel')}</i>`,
          sfx: 'Text',
        });
        state.gameEvent.eventStepStack.push([...current.cancel]);
        state.gameEvent.indexStack.push(0);
      }
    });
  };
};

export const completeRaiseHiddenPotential = (
  item: Item | null,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    processAdvance(dispatch, getState, (state, current) => {
      if (current?.kind !== 'raiseHiddenPotential') {
        const service = getAnalyticsService();
        if (service) {
          service.track('error:eventError', {
            props: {
              error: 'Expected raiseHiddenPotential but got ' + current?.kind,
              current: current ? JSON.stringify(current).substring(0, 160) : 'undefined',
            },
          });
        }
        console.error('Expected raiseHiddenPotential but got', current);
        return;
      }

      const pushCancel = () => {
        state.gameEvent.textHistory.push({
          text: `&gt; <i style="color: grey">${t('Cancel')}</i>`,
          sfx: 'Text',
        });
        state.gameEvent.eventStepStack.push([...current.cancel]);
        state.gameEvent.indexStack.push(0);
      };

      if (!item) {
        pushCancel();
        return;
      }

      const itemKey = getItemKey(item);
      const existing = state.inventory.items.find((e) => getItemKey(e) === itemKey);
      const total = (item.harmonyAugment?.quality ?? 0) + (item.hiddenPotential ?? 0);
      const costStacks = current.costItem
        ? (state.inventory.items.find((e) => e.name === current.costItem!.name)?.stacks ?? 0)
        : 0;

      // Look for a matching equipped item so we can imbue it in place rather than going
      // through the inventory. Equipping items in this game removes them from inventory,
      // so the equipped and inventory paths are normally mutually exclusive.
      const p = state.player.player;
      const matchesSlot = (slot: ItemDesc | undefined) => slot != null && itemsMatch(slot, item);
      const itemEquipped =
        matchesSlot(p.clothing) ||
        matchesSlot(p.cauldron) ||
        getEquippedFlames(p).some(matchesSlot) ||
        matchesSlot(p.mount) ||
        p.talismans.some(matchesSlot) ||
        p.artefacts.some(matchesSlot);

      // Apply the +1 potential to whichever equipped slot holds the item. Only called after
      // the cap/cost guards pass, so a rejected imbue never mutates the equipped gear.
      const upgradeEquipped = (upgrade: ItemDesc): void => {
        if (matchesSlot(p.clothing)) {
          state.player.player = { ...p, clothing: upgrade };
          return;
        }
        if (matchesSlot(p.cauldron)) {
          state.player.player = { ...p, cauldron: upgrade };
          return;
        }
        const flames = getEquippedFlames(p);
        const flameIndex = flames.findIndex(matchesSlot);
        if (flameIndex >= 0) {
          flames[flameIndex] = upgrade;
          state.player.player = { ...p, ...flameEquipment(flames) };
          return;
        }
        if (matchesSlot(p.mount)) {
          state.player.player = { ...p, mount: upgrade };
          return;
        }

        const talismanIdx = p.talismans.findIndex(matchesSlot);
        if (talismanIdx !== -1) {
          const newTalismans = [...p.talismans];
          newTalismans[talismanIdx] = upgrade;
          state.player.player = { ...p, talismans: newTalismans };
          return;
        }

        const artefactIdx = p.artefacts.findIndex(matchesSlot);
        if (artefactIdx !== -1) {
          const newArtefacts = [...p.artefacts];
          newArtefacts[artefactIdx] = upgrade;
          state.player.player = { ...p, artefacts: newArtefacts };
        }
      };

      const upgradeDesc: ItemDesc = {
        name: item.name,
        enchantment: item.enchantment
          ? { kind: item.enchantment.kind, rarity: item.enchantment.rarity }
          : undefined,
        hiddenPotential: (item.hiddenPotential ?? 0) + 1,
        // Carry the harmony augment through: sublime items store their quality
        // tier (gold stars) here, and dropping it would silently reset the
        // item to a no-quality base piece on every imbue potential (issue
        // #7605).
        harmonyAugment: item.harmonyAugment,
        attunements: item.attunements,
        corruption: getCorruptionName(item.corruption),
      };

      if (
        total >= current.maxStars ||
        (current.costItem && costStacks < current.costItem.amount) ||
        (!itemEquipped && !existing)
      ) {
        pushCancel();
        return;
      }

      if (itemEquipped) {
        upgradeEquipped(upgradeDesc);
      }

      if (current.costItem) {
        doRemoveItem(state.inventory, {
          name: current.costItem.name,
          stacks: current.costItem.amount,
        });
      }

      if (!itemEquipped) {
        doRemoveItem(state.inventory, { ...existing!, stacks: 1 });
        doAddItem(state.inventory, {
          name: existing!.name,
          enchantment: existing!.enchantment,
          hiddenPotential: (existing!.hiddenPotential ?? 0) + 1,
          harmonyAugment: existing!.harmonyAugment,
          attunements: existing!.attunements,
          corruption: existing!.corruption,
          stacks: 1,
        });
      }

      state.gameEvent.eventStepStack.push([
        {
          kind: 'displayAddItem',
          item: {
            name: item.name,
            harmonyAugment: item.harmonyAugment,
            attunements: item.attunements,
            corruption: getCorruptionName(item.corruption),
            hiddenPotential: (item.hiddenPotential ?? 0) + 1,
            enchantment: item.enchantment,
            stacks: 1,
          },
          text: t('&gt; <i style="color: grey">{itemName} gains a thread of potential</i>', {
            itemName: item.name,
          }),
        },
        ...current.success,
      ]);
      state.gameEvent.indexStack.push(0);
    });
  };
};

export const completeStudyItem = (
  item: Item | null,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    processAdvance(dispatch, getState, (state, current) => {
      if (current?.kind !== 'studyItem') {
        const service = getAnalyticsService();
        if (service) {
          service.track('error:eventError', {
            props: {
              error: 'Expected studyItem but got ' + current?.kind,
              current: current ? JSON.stringify(current).substring(0, 160) : 'undefined',
            },
          });
        }
        console.error('Expected studyItem but got', current);
        return;
      }

      const pushCancel = () => {
        state.gameEvent.textHistory.push({
          text: `&gt; <i style="color: grey">${t('Cancel')}</i>`,
          sfx: 'Text',
        });
        state.gameEvent.eventStepStack.push([...current.cancel]);
        state.gameEvent.indexStack.push(0);
      };

      if (!item) {
        pushCancel();
        return;
      }

      const itemKey = getItemKey(item);
      const existing = state.inventory.items.find((e) => getItemKey(e) === itemKey);

      // The Lantern Festival Robe is a one-of-a-kind garment from another world.
      // It is added to the inventory without a quality tier (see taiKongTreasureTiles),
      // so we treat its pillarCreation tier as its effective quality for the study
      // interaction. This lets Fei Na Li take it apart and recognise the foreign weave.
      const isLanternFestivalRobe = item.name === 'Lantern Festival Robe';
      const quality =
        isLanternFestivalRobe && (item.harmonyAugment?.quality ?? 0) <= 0
          ? 5
          : (item.harmonyAugment?.quality ?? 0);

      if (
        !existing ||
        quality <= 0 ||
        (state.inventory.favoritedItems ?? []).includes(itemKey) ||
        existing.stacks <= getItemMinStacks(existing, state.player.player.storedEquipmentLoadouts)
      ) {
        pushCancel();
        return;
      }

      doRemoveItem(state.inventory, { ...existing, stacks: 1 });

      if (current.studyFlag) {
        state.gameData.flags = { ...state.gameData.flags };
        state.gameData.flags[current.studyFlag] =
          (state.gameData.flags[current.studyFlag] ?? 0) + quality;
      }

      const approval = Math.max(
        current.minApproval,
        Math.floor(quality * current.approvalPerQuality),
      );

      const lanternReactions: EventStep[] = isLanternFestivalRobe
        ? [
            {
              kind: 'speech',
              character: current.character,
              pose: 'examining',
              text: `She turns the fabric over in her hands, then holds it up to the light and watches the weave shift. Her lips part, then close. "This isn't from our world." She looks at you, eyes bright. "Where did you find this? I've traveled all across this world, and these stitches follow no pattern I know. I don't recognize the hands, the tools, or anything else about this craft." She pauses as she lays it flat across her knees. "I can't learn from it as I do from our own work, but I'll take what I can from it. There's something here worth studying, even if I can't read it."`,
            },
          ]
        : [];

      state.gameEvent.eventStepStack.push([
        {
          kind: 'displayRemoveItem',
          item: {
            name: item.name,
            harmonyAugment: item.harmonyAugment,
            attunements: item.attunements,
            corruption: getCorruptionName(item.corruption),
            hiddenPotential: item.hiddenPotential,
            enchantment: item.enchantment,
            stacks: 1,
          },
          text: t('&gt; <i style="color: grey">{itemName} taken apart for study</i>', {
            itemName: item.name,
          }),
        },
        { kind: 'approval', character: current.character, amount: String(approval) },
        ...lanternReactions,
        ...current.success,
      ]);
      state.gameEvent.indexStack.push(0);
    });
  };
};

/**
 * Resolve an `oreExtractor` step. Passing an `extractorName` installs that
 * extractor (consuming it from the inventory) and marks the chamber complete so
 * it is recorded as reached; passing null leaves the vein untouched, so the
 * chamber stays unreached and can be attempted again later.
 */
export const completeOreExtractor = (
  extractorName: string | null,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    processAdvance(dispatch, getState, (state, current) => {
      if (current?.kind !== 'oreExtractor') {
        console.error('Expected oreExtractor but got', current);
        return;
      }

      if (!extractorName) {
        state.gameEvent.textHistory.push({
          text: t('&gt; <i style="color: grey">You leave the vein untouched.</i>'),
          sfx: 'Text',
        });
        return;
      }

      const existing = state.inventory.items.find((e) => e.name === extractorName);
      if (existing) {
        doRemoveItem(state.inventory, { ...existing, stacks: 1 });
      }

      state.gameEvent.flags = { ...state.gameEvent.flags };
      state.gameEvent.flags['complete'] = 1;

      state.gameEvent.textHistory.push({
        text: t('&gt; <i style="color: grey">You drive the {extractorName} into the vein.</i>', {
          extractorName,
        }),
        sfx: 'Text',
      });
    });
  };
};

export const pickChoice = (
  choiceIndex: number,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    let recapMetric: string | undefined;
    processAdvance(dispatch, getState, (state, current) => {
      if (current?.kind !== 'choice') {
        const service = getAnalyticsService();
        if (service) {
          service.track('error:eventError', {
            props: {
              error: 'Expected choice but got ' + current?.kind,
              current: current ? JSON.stringify(current).substring(0, 160) : 'undefined',
            },
          });
        }
        state.gameEvent.textHistory.push({
          text: t(
            '&gt; <i style="color: red">Error! Expected \'choice\' but got {conditional_value}</i>',
            { conditional_value: current ? JSON.stringify(current) : 'undefined' },
          ),
          sfx: 'Text',
        });
        console.error('Expected choice but got', current);
        return;
      }

      const choice = current.choices[choiceIndex];
      recapMetric = choice.recapMetric;

      state.gameEvent.textHistory.push({
        text: t('&gt; <i style="color: grey">{substituteTextVariables_result}</i>', {
          substituteTextVariables_result: substituteTextVariables(
            t(choice.text),
            state.player.player,
            getFlags(state, getGlobalModFlags()),
          ),
        }),
        sfx: 'Text',
      });
      state.gameEvent.eventStepStack.push([...choice.children]);
      state.gameEvent.indexStack.push(0);
    });
    if (recapMetric) addMetric(recapMetric);
  };
};

export const advanceEvent = (): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    const pendingPuzzle = getCurrentStep(state)?.kind === 'formationPuzzle';
    if (pendingPuzzle && state.formationPuzzle.active) return;
    // Recover a dismissed puzzle at its current step until an outcome is supplied.
    processAdvance(dispatch, getState, () => {}, !pendingPuzzle);
  };
};

export const cancelAddToExtracted = (): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    processAdvance(dispatch, getState, (state, current) => {
      if (current.kind !== 'addToExtracted') {
        return;
      }

      state.gameEvent.textHistory.push({
        text: `&gt; <i style="color: grey">${t('Cancel')}</i>`,
        sfx: 'Text',
      });
      state.gameEvent.eventStepStack.push([...current.cancel]);
      state.gameEvent.indexStack.push(0);
    });
  };
};

const endEventAction = eventSlice.actions.endEvent;

/**
 * Ends the active event. Credits exploration for the event's
 * `whereExploring` location if the player is not injured (#9577).
 */
export const endEvent = (payload?: {
  year: number;
  month: number;
  day: number;
  historyLimit?: number;
}): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    const exploreLocation = state.gameEvent.whereExploring;
    if (exploreLocation && !state.player.player.injured) {
      dispatch(
        markExploration({
          location: exploreLocation,
          amount: getExplorationAmount(state.player.player),
        }),
      );
    }
    if (state.battles.eventStateSnapshot) dispatch(clearEventBattle());
    dispatch(endEventAction(payload));
    const event = state.gameEvent.gameEvent;
    if (
      payload &&
      event &&
      (!getCurrentStep(state) ||
        isEventAtEnd(state.gameEvent.eventStepStack, state.gameEvent.indexStack))
    ) {
      addMetric('eventsCompletedAt/' + event.location);
    }
  };
};

export const resolveEventFollowerReplacement = (
  dismissedCharacter: string,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    const current = getCurrentStep(state);
    if (current?.kind !== 'addFollower') {
      return;
    }

    const followDef = current.followDef ?? characterMap[current.character]?.followInteraction;
    if (!followDef) {
      return;
    }

    dispatch(
      breakPartyMember(
        dismissedCharacter,
        getDismissCooldown(dismissedCharacter, state.characters),
      ),
    );
    dispatch(formParty(current.character, followDef.duration));
    dispatch(advanceEvent());
  };
};

/**
 * Start a fresh event, guarding against clobbering one that is already active.
 *
 * `initEvent` deliberately refuses to overwrite an active event so it never
 * drops an in-progress one. The problem is that callers pair it with an
 * unconditional `advanceEvent()`: when an event is already active the
 * `initEvent` silently no-ops, but the `advanceEvent()` still runs and advances
 * the WRONG (already-active) event instead, corrupting it. The caller's own
 * side-effects (quest attach/consume, exploration, encounter cooldowns) then
 * fire against an event that never started. This is the race behind the
 * "empty text box, the fight/craft never opens, but the task is still consumed"
 * report, and the reason a reload (which clears the transient event state)
 * makes the retry work.
 *
 * This centralises the guard that was previously applied only to
 * `triggerMapEvent` (issue #6587): only init + advance when no event is active,
 * and return whether the event actually started so callers can gate their
 * side-effects on it.
 */
export const startEvent = (params: {
  player: PlayerEntity;
  gameEvent: GameEvent;
  quest?: { name: string; index: number };
  chamber?: string;
  eventFlags?: Record<string, number>;
  expeditionTile?: string;
  whereExploring?: string;
  /**
   * Buffs to attach before the first step runs. `initEvent` clears
   * `eventBuffs`, so callers that need them (the mine's chamber sickness) must
   * set them after the init and before the advance. Pass them here rather than
   * interleaving a `setEventBuffs` dispatch, which would reintroduce the
   * unguarded init + advance pair this helper exists to remove.
   */
  eventBuffs?: Buff[];
}): ThunkAction<boolean, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    if (state.gameEvent.gameEvent) {
      return false;
    }

    if (
      !isGameEventQuestStepSatisfied(
        params.gameEvent.requiredQuestStep,
        state.quests.quests,
        params.gameEvent.requiredQuestStep ? getFlags(state, getGlobalModFlags()) : {},
      )
    ) {
      return false;
    }

    const { eventBuffs, ...initParams } = params;

    dispatch(
      initEvent({
        ...initParams,
        gameEvent: resolveSectEventDiscipleActors(initParams.gameEvent, state.sect),
      }),
    );
    if (eventBuffs && eventBuffs.length > 0) {
      dispatch(setEventBuffs(eventBuffs));
    }
    dispatch(advanceEvent());

    if (params.gameEvent.recapMetric) {
      addMetric(params.gameEvent.recapMetric, params.gameEvent.recapMetricAmount ?? 1);
    }
    return true;
  };
};

/**
 * Start a world-map event at a location and consume its marker.
 *
 * Traveling to a map-event marker advances time, which can trigger another
 * event to interject before this one runs (e.g. a manifestation gift fired
 * from `changeCurrentLocation`). When an event is already active, `initEvent`
 * refuses to overwrite it, so firing the map event here would silently drop it
 * while still consuming the marker via `completeMapEvent` and advancing the
 * interjecting event. Guard against that: if an event is already active, leave
 * the marker untouched so the player can trigger it once the current event
 * resolves. Returns whether the map event was actually started.
 */
export const triggerMapEvent = (
  location: string,
  mapEvent: LocationMapEvent,
): ThunkAction<boolean, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    if (getState().gameEvent.gameEvent) {
      return false;
    }

    const state = getState();
    const player = state.player.player;

    const flags = getFlags(state, getGlobalModFlags());
    if (
      !evalExp(mapEvent.condition, flags) ||
      !getActiveMapEvents(location, state.location.locations[location], false, flags).some(
        (active) => active.name === mapEvent.name,
      )
    ) {
      return false;
    }

    dispatch(
      initEvent({
        player,
        gameEvent: resolveSectEventDiscipleActors({ location, steps: mapEvent.event }, state.sect),
      }),
    );
    dispatch(advanceEvent());
    dispatch(completeMapEvent({ locationName: location, eventName: mapEvent.name }));
    addMetric('mapEventsTriggered/' + location);
    dispatch(markExploration({ location, amount: getExplorationAmount(player) }));
    dispatch(recordCompleteEvent(mapEvent.name));

    return true;
  };
};

export default eventSlice.reducer;
