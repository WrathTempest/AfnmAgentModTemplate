import { expect, it } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../store';
import { meridianOpeningBringDownTheFuyun as quest } from '../data/quests/sectBattles/meridianOpening/bringDownTheFuyun';
import {
  addQuest,
  createMissionHallRewardEvent,
  markQuestEventComplete,
} from '../store/slices/questSlice';
import {
  advanceEvent,
  completeBattle,
  endEvent,
  initEvent,
} from '../store/slices/event/eventSlice';
import { setFlags } from '../store/slices/gameDataSlice';
import { updatePlayer } from '../store/slices/playerSlice';
import { sectRanks, type SectRank } from '../types/sect';
import { createInitialSectPopulation } from '../data/sect/sectPopulation';
import { sectBattleBuilds } from '../battle/sectBuilds';
import { setBattleFormation, updateBattleState } from '../store/slices/battleSlice';
import {
  battleFinishersUnlocked,
  battleInstructionComplete,
  battleInstructionStarted,
} from '../battle/progressionFlags';
import {
  assignedSectRaidRoster,
  createSectRaidAssignment,
  sectRaidContent,
} from '../battle/sectRaids';
import { eligibleSectRaidRoster } from '../battle/sectRaids';
import {
  battleCrystalPool,
  getPlayerBattleUnit,
  lockedBattleCrystalArts,
  playerKnownBattleArts,
  PLAYER_BATTLE_ID,
  schoolCrystalArts,
} from '../battle/playerProgression';
import { unitedResolve } from '../data/battleArts/none/utility/unitedResolve';
import { autoBuildBattleFormation, autoPlaceBattleUnits } from '../battle/content';
import { createBattleStart, replayBattle } from '../battle/replay';
import {
  beginSectRaidBattle,
  cancelBattlePreparation,
  equipPlayerBattleArt,
} from './progressionCommands';
import { settleBattle } from '../battle/host';
import { getFlags } from '../util/getFlags';
import { findQuestBattle } from '../data/quests/sectBattleQuests';

it('gates United Resolve behind the Finisher unlock for learning and equipment', () => {
  const initial = rootReducer(undefined, { type: 'init' });
  const battles = {
    ...initial.battles,
    learnedPlayerArts: [unitedResolve.name],
  };
  const lockedFlags: Record<string, number> = {};
  const unlockedFlags = { [battleFinishersUnlocked]: 1 };
  const allFistArts = schoolCrystalArts('fist', unlockedFlags).map((art) => art.name);

  expect(unitedResolve.unlockFlag).toBe(battleFinishersUnlocked);
  expect(playerKnownBattleArts(battles, lockedFlags)).not.toContain(unitedResolve.name);
  expect(playerKnownBattleArts(battles, unlockedFlags)).toContain(unitedResolve.name);
  expect(lockedBattleCrystalArts('fist', [], lockedFlags).map((art) => art.name)).toContain(
    unitedResolve.name,
  );
  expect(lockedBattleCrystalArts('fist', [], unlockedFlags).map((art) => art.name)).not.toContain(
    unitedResolve.name,
  );
  expect(battleCrystalPool('fist', allFistArts, lockedFlags)).not.toContain(unitedResolve);
  expect(battleCrystalPool('fist', allFistArts, unlockedFlags)).toContain(unitedResolve);
});

function createMissionStore(rank: SectRank = 'innerDisciple') {
  const initialState = rootReducer(undefined, { type: 'init' });
  const arts = sectBattleBuilds.fist[0].arts;
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initialState,
      player: {
        ...initialState.player,
        player: { ...initialState.player.player, realm: 'meridianOpening' },
      },
      sect: {
        ...initialState.sect,
        rank,
        disciples: createInitialSectPopulation(),
      },
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(setFlags({ [battleInstructionComplete]: 1, [battleInstructionStarted]: 1 }));
  store.dispatch(
    updateBattleState({
      ...store.getState().battles,
      learnedPlayerArts: [arts.martial.name, arts.special.name],
      playerArts: { martial: arts.martial.name, special: arts.special.name },
    }),
  );
  store.dispatch(addQuest(quest.name));
  return store;
}

function enterMission(store: ReturnType<typeof createMissionStore>) {
  const objective = quest.steps[0];
  if (objective.kind !== 'event') throw new Error('Expected mission event');
  store.dispatch(
    initEvent({
      player: store.getState().player.player,
      gameEvent: objective.event,
      quest: { name: quest.name, index: 0 },
    }),
  );
  for (let count = 0; count < 10 && !store.getState().battles.eventStateSnapshot; count++)
    store.dispatch(advanceEvent());
  expect(store.getState().battles.eventStateSnapshot).toBeDefined();
}

it('launches a player-only mission battle and awards its solo victory exactly once', () => {
  const store = createMissionStore();
  enterMission(store);
  store.dispatch(updatePlayer({ ...store.getState().player.player, realm: 'lifeFlourishing' }));
  const state = store.getState();
  const assignment = state.battles.raid;
  if (!assignment) throw new Error('Missing mission assignment');
  const raid = assignment.definition ?? findQuestBattle(assignment.id, assignment.realm);
  if (!raid) throw new Error('Missing mission definition');
  const { catalogue, encounters: [encounter] } = sectRaidContent(raid, assignment.realm);
  const player = getPlayerBattleUnit(state.player.player, state.battles, state.gameData.flags);
  const formation = {
    ...state.battles.formation,
    units: [{ rosterUnitId: player.id, position: { x: 5, y: 5 } }],
  };
  expect(encounter.capacity).toBeGreaterThan(1);
  const initial = createBattleStart(catalogue, encounter, [player], formation, 17);
  expect(store.dispatch(beginSectRaidBattle('solo', initial))).toBe(true);
  const simulation = replayBattle(catalogue, initial);
  expect(simulation.snapshot().actors.filter((actor) => actor.side === 'ally')).toHaveLength(1);
  simulation.advance(110);
  const snapshot = simulation.snapshot();
  expect(snapshot.result?.outcome).toBe('victory');
  store.dispatch(settleBattle('solo', snapshot));
  store.dispatch(settleBattle('solo', snapshot));
  expect(store.getState().inventory.items).toContainEqual(
    expect.objectContaining({ name: 'Lone Command Piece', stacks: 1 }),
  );
});

it('pays vault favour and a slip on reporting without battle loot or spirit stones', () => {
  const store = createMissionStore();
  enterMission(store);
  const state = store.getState();
  const assignment = state.battles.raid;
  if (!assignment) throw new Error('Missing actual event assignment');
  const definition = findQuestBattle(assignment.id, assignment.realm);
  if (!definition) throw new Error('Missing mission definition');
  const { catalogue, encounters } = sectRaidContent(definition, assignment.realm);
  const encounter = encounters[0];
  const expected = encounter.rewards?.victory?.items ?? [];
  expect(expected).toEqual([]);
  const roster = assignedSectRaidRoster(
    [
      getPlayerBattleUnit(state.player.player, state.battles, state.gameData.flags),
      ...eligibleSectRaidRoster(state.sect, state.characters, state.gameData.flags),
    ],
    assignment,
  );
  const formation = autoBuildBattleFormation(encounter, state.battles.formation, roster);
  const initial = createBattleStart(catalogue, encounter, roster, formation, 17);
  expect(store.dispatch(beginSectRaidBattle('reward-probe', initial))).toBe(true);
  expect(store.dispatch(cancelBattlePreparation())).toBe(false);
  expect(
    store.dispatch(equipPlayerBattleArt('martial', sectBattleBuilds.fist[0].arts.martial.name)),
  ).toBe(false);
  const snapshot = replayBattle(catalogue, initial).snapshot();
  // Inject the successful outcome so the probe isolates settlement and event continuation.
  snapshot.result = {
    outcome: 'victory',
    duration: 10,
    rewards: encounter.rewards?.victory ?? { items: [] },
    units: [],
  };
  store.dispatch(settleBattle('reward-probe', snapshot));
  store.dispatch(settleBattle('reward-probe', snapshot));
  expect(store.getState().battles.active?.result?.rewards).toEqual({ items: expected });
  expect(store.getState().inventory.money).toBe(0);
  expect(store.getState().inventory.favour).toBe(0);
  expect(store.getState().inventory.items).toEqual(state.inventory.items);
  expect(store.dispatch(completeBattle())).toBe(true);
  for (let count = 0; count < 10; count++) store.dispatch(advanceEvent());
  // This is the final Continue action performed by useEventContinueAction.
  const finishedEvent = store.getState().gameEvent;
  expect(finishedEvent.flags.preventQuestStepCompletion).toBeFalsy();
  if (!finishedEvent.sourceQuest) throw new Error('Missing resumed mission source');
  store.dispatch(
    markQuestEventComplete({
      name: finishedEvent.sourceQuest.name,
      stepIndex: finishedEvent.sourceQuest.index,
    }),
  );
  store.dispatch(endEvent());
  const afterBattle = store.getState();
  expect(afterBattle.quests.quests.find((entry) => entry.name === quest.name)?.completed).toContain(
    0,
  );
  const flags = getFlags(afterBattle, {});
  const progress = afterBattle.quests.quests.filter((entry) => entry.name === quest.name);
  const report = createMissionHallRewardEvent(progress, flags);
  store.dispatch(initEvent({ player: afterBattle.player.player, gameEvent: report }));
  for (let count = 0; count < 10; count++) store.dispatch(advanceEvent());
  store.dispatch(endEvent());
  const final = store.getState();
  const actualItems = final.inventory.items.map((item) => item.name);
  const slip = quest.rewards.find((reward) => reward.kind === 'item');
  if (slip?.kind !== 'item') throw new Error('Expected normal quest slip reward');
  expect(actualItems).toContain(slip.item.name);
  expect(final.inventory.items.find((item) => item.name === slip.item.name)?.stacks).toBe(1);
  expect(final.inventory.money).toBe(0);
  expect(final.inventory.favour).toBe(3480);
});

it('starts a mission battle without prepared player arts when the player is not deployed', () => {
  const store = createMissionStore();
  enterMission(store);
  store.dispatch(updatePlayer({ ...store.getState().player.player, hp: 1, injured: true }));
  const state = store.getState();
  const assignment = state.battles.raid;
  if (!assignment) throw new Error('Missing actual event assignment');
  expect(assignment.roster).toBeUndefined();

  store.dispatch(
    updateBattleState({
      ...state.battles,
      learnedPlayerArts: [],
      playerArts: undefined,
    }),
  );
  const unprepared = store.getState();
  const definition = assignment.definition ?? findQuestBattle(assignment.id, assignment.realm);
  if (!definition) throw new Error('Missing mission definition');
  const roster = assignedSectRaidRoster(
    [
      getPlayerBattleUnit(unprepared.player.player, unprepared.battles, unprepared.gameData.flags),
      ...eligibleSectRaidRoster(
        unprepared.sect,
        unprepared.characters,
        unprepared.gameData.flags,
      ),
    ],
    assignment,
  ).filter((entry) => entry.id !== PLAYER_BATTLE_ID);
  const { catalogue, encounters } = sectRaidContent(
    definition,
    assignment.realm,
    roster.length,
    assignment.realmMode,
  );
  const formation = autoBuildBattleFormation(
    encounters[0],
    unprepared.battles.formation,
    roster,
  );
  expect(formation.units.length).toBe(encounters[0].capacity);
  expect(formation.units.some((unit) => unit.rosterUnitId === PLAYER_BATTLE_ID)).toBe(false);

  const initial = createBattleStart(catalogue, encounters[0], roster, formation, 23);
  store.dispatch(setBattleFormation(formation));
  expect(store.dispatch(beginSectRaidBattle('npc-only-mission', initial))).toBe(true);
});

it.each(sectRanks)('starts a full deployment at %s with an injured, unprepared player', (rank) => {
  const store = createMissionStore(rank);
  enterMission(store);
  store.dispatch(updatePlayer({ ...store.getState().player.player, hp: 1, injured: true }));
  store.dispatch(
    updateBattleState({
      ...store.getState().battles,
      learnedPlayerArts: [],
      playerArts: undefined,
    }),
  );
  const state = store.getState();
  const assignment = state.battles.raid;
  if (!assignment) throw new Error('Missing actual event assignment');
  const definition = assignment.definition ?? findQuestBattle(assignment.id, assignment.realm);
  if (!definition) throw new Error('Missing mission definition');
  const roster = assignedSectRaidRoster(
    [
      getPlayerBattleUnit(state.player.player, state.battles, state.gameData.flags),
      ...eligibleSectRaidRoster(state.sect, state.characters, state.gameData.flags),
    ],
    assignment,
  );
  const { catalogue, encounters } = sectRaidContent(
    definition,
    assignment.realm,
    roster.length,
    assignment.realmMode,
  );
  const formation = autoBuildBattleFormation(
    encounters[0],
    autoPlaceBattleUnits(
      encounters[0],
      { ...state.battles.formation, units: [] },
      roster.filter((entry) => entry.id === PLAYER_BATTLE_ID),
    ),
    roster,
  );
  expect(formation.units.length).toBe(encounters[0].capacity);
  expect(formation.units.some((unit) => unit.rosterUnitId === PLAYER_BATTLE_ID)).toBe(true);
  const initial = createBattleStart(catalogue, encounters[0], roster, formation, 23);
  expect(
    replayBattle(catalogue, initial).snapshot().actors.some(
      (actor) => actor.rosterUnitId === PLAYER_BATTLE_ID,
    ),
  ).toBe(true);
  const empty = createBattleStart(
    catalogue,
    encounters[0],
    roster,
    { ...formation, units: [] },
    23,
  );
  expect(store.dispatch(beginSectRaidBattle('empty-mission', empty))).toBe(false);
  store.dispatch(setBattleFormation(formation));
  expect(store.dispatch(beginSectRaidBattle('injured-player-mission', initial))).toBe(true);
});

it('restores a retained quest deployment and assigned roster after leaving preparation', () => {
  const store = createMissionStore();
  enterMission(store);
  const originalRaid = store.getState().battles.raid;
  if (!originalRaid) throw new Error('Missing actual event assignment');
  const formation = {
    ...store.getState().battles.formation,
    units: [{ rosterUnitId: 'player', position: { x: 1.25, y: 2.5 } }],
  };
  store.dispatch(setBattleFormation(formation));

  expect(store.dispatch(cancelBattlePreparation())).toBe(true);
  expect(store.getState().battles.eventPreparations).toBeDefined();
  enterMission(store);

  expect(store.getState().battles.formation).toEqual(formation);
  expect(store.getState().battles.raid?.rosterIds).toEqual(originalRaid.rosterIds);
});

it('allows changing arts during preparation without replacing the reserve or positions', () => {
  const store = createMissionStore();
  enterMission(store);
  store.dispatch(
    setBattleFormation({
      ...store.getState().battles.formation,
      units: [{ rosterUnitId: 'player', position: { x: 5, y: 5 } }],
    }),
  );
  const before = store.getState();
  const arts = sectBattleBuilds.blood[0].arts;
  store.dispatch(
    updateBattleState({
      ...before.battles,
      learnedPlayerArts: [
        ...(before.battles.learnedPlayerArts ?? []),
        arts.martial.name,
        arts.special.name,
      ],
    }),
  );
  expect(store.dispatch(equipPlayerBattleArt('martial', arts.martial.name))).toBe(true);
  expect(store.dispatch(equipPlayerBattleArt('special', arts.special.name))).toBe(true);
  const after = store.getState();
  expect(after.battles.raid).toBe(before.battles.raid);
  expect(after.battles.formation).toBe(before.battles.formation);
  expect(after.battles.eventStateSnapshot).toBe(before.battles.eventStateSnapshot);
  expect(after.calendar).toEqual(before.calendar);
  expect(after.quests).toEqual(before.quests);
});

it('cancels preparation without defeat, time, rewards or quest progress and permits re-entry', () => {
  const store = createMissionStore();
  enterMission(store);
  const before = store.getState();
  expect(store.dispatch(completeBattle())).toBe(false);
  expect(store.dispatch(cancelBattlePreparation())).toBe(true);
  const cancelled = store.getState();
  expect(cancelled.battles.eventStateSnapshot).toBeUndefined();
  expect(cancelled.battles.active).toBeUndefined();
  expect(cancelled.battles.raid).toBeUndefined();
  expect(cancelled.gameEvent.gameEvent).toBeUndefined();
  expect(cancelled.calendar).toEqual(before.calendar);
  expect(cancelled.quests).toEqual(before.quests);
  expect(cancelled.inventory).toEqual(before.inventory);
  expect(cancelled.gameData.flags).toEqual(before.gameData.flags);
  enterMission(store);
  expect(store.getState().battles.raid?.id).toBe(before.battles.raid?.id);
  expect(store.getState().battles.playerArts).toEqual(before.battles.playerArts);
  expect(
    store.getState().quests.quests.find((entry) => entry.name === quest.name)?.completed,
  ).toEqual([]);
});
