import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '../index';
import {
  beginBattle,
  eventBattlePreparationKey,
  setBattleFormation,
  updateBattleState,
} from './battleSlice';
import { removeQuest, updateQuests } from './questSlice';
import { settleBattle } from '../../battle/host';
import { createBattleStart } from '../../battle/replay';
import type { BattleSnapshot } from '../../types/battleSimulation';

const resultSnapshot = (): BattleSnapshot => ({
  version: 1,
  encounter: {
    name: 'test',
    description: '',
    background: '',
    capacity: 12,
    width: 20,
    depth: 8,
    deploymentArea: { x: 0, y: 0, width: 9, depth: 8 },
    enemies: [],
  },
  formation: { name: '', units: [], treasures: [] },
  roster: [],
  actors: [],
  fields: [],
  effects: [],
  cohorts: [],
  visuals: [],
  tick: 300,
  remainder: 0,
  random: 1,
  sequence: 1,
  waves: [],
  result: {
    outcome: 'victory',
    duration: 10,
    rewards: { items: [], money: 40 },
    units: [],
  },
});

const startOf = (snapshot: BattleSnapshot) =>
  createBattleStart(
    { arts: {}, buffs: {}, enemies: {} },
    snapshot.encounter,
    snapshot.roster,
    snapshot.formation,
    snapshot.random,
  );

describe('battle persistence and settlement', () => {
  it('retains event deployment by quest step and encounter until that quest step ends', () => {
    const store = configureStore({ reducer: rootReducer });
    const sourceQuest = { name: 'Test quest', index: 2 };
    const encounter = 'test-encounter';
    store.dispatch(
      updateBattleState({
        ...store.getState().battles,
        eventStateSnapshot: { ...store.getState().gameEvent, sourceQuest },
        raid: { id: encounter, realm: 'qiCondensation', rosterIds: ['player', 'disciple'] },
      }),
    );
    const formation = {
      name: 'Test formation',
      units: [{ rosterUnitId: 'player', position: { x: 2, y: 3 } }],
      treasures: ['Test treasure'],
    };
    store.dispatch(setBattleFormation(formation));
    const key = eventBattlePreparationKey(sourceQuest, encounter);

    expect(store.getState().battles.eventPreparations?.[key]).toMatchObject({
      sourceQuest,
      encounter,
      formation,
      raid: { rosterIds: ['player', 'disciple'] },
    });

    store.dispatch(
      updateQuests({
        quests: [
          {
            name: sourceQuest.name,
            seenUpTo: 2,
            completed: [],
            killTally: {},
            raidsComplete: 0,
          },
        ],
      }),
    );
    expect(store.getState().battles.eventPreparations?.[key]).toBeDefined();

    store.dispatch(
      updateQuests({
        quests: [
          {
            name: sourceQuest.name,
            seenUpTo: 2,
            completed: [sourceQuest.index],
            killTally: {},
            raidsComplete: 0,
          },
        ],
      }),
    );
    expect(store.getState().battles.eventPreparations?.[key]).toBeUndefined();
  });

  it('retains a cleared deployment and removes it when the quest is removed', () => {
    const store = configureStore({ reducer: rootReducer });
    const sourceQuest = { name: 'Test quest', index: 0 };
    const encounter = 'test-encounter';
    const key = eventBattlePreparationKey(sourceQuest, encounter);
    store.dispatch(
      updateBattleState({
        ...store.getState().battles,
        eventStateSnapshot: { ...store.getState().gameEvent, sourceQuest },
        raid: { id: encounter, realm: 'qiCondensation', rosterIds: ['player'] },
      }),
    );

    store.dispatch(
      setBattleFormation({
        name: 'Test',
        units: [{ rosterUnitId: 'player', position: { x: 1, y: 1 } }],
        treasures: [],
      }),
    );
    store.dispatch(setBattleFormation({ name: 'Test', units: [], treasures: [] }));
    expect(store.getState().battles.eventPreparations?.[key]?.formation.units).toEqual([]);

    store.dispatch(removeQuest(sourceQuest.name));
    expect(store.getState().battles.eventPreparations?.[key]).toBeUndefined();
  });

  it('settles rewards once without saving the live simulation', () => {
    const store = configureStore({ reducer: rootReducer });
    const snapshot = resultSnapshot();
    store.dispatch(beginBattle({ id: 'first', initial: startOf(snapshot) }));
    store.dispatch(settleBattle('first', snapshot));
    store.dispatch(settleBattle('first', snapshot));
    expect(store.getState().inventory.money).toBe(40);
    expect(store.getState().battles.active?.settled).toBe(true);
    expect(store.getState().battles.active?.result).toBeDefined();
    expect(store.getState().battles.active).not.toHaveProperty('snapshot');
  });

  it('records first clears and gives no repeat rewards', () => {
    const store = configureStore({ reducer: rootReducer });
    const snapshot = resultSnapshot();
    for (const id of ['first', 'second']) {
      store.dispatch(beginBattle({ id, initial: startOf(snapshot) }));
      store.dispatch(settleBattle(id, snapshot));
    }
    expect(store.getState().inventory.money).toBe(40);
    expect(store.getState().battles.cleared).toHaveLength(1);
    expect(store.getState().battles.active?.result?.rewards).toEqual({
      items: [],
    });
  });

  it('ignores results belonging to another battle', () => {
    const store = configureStore({ reducer: rootReducer });
    const snapshot = resultSnapshot();
    store.dispatch(beginBattle({ id: 'current', initial: startOf(snapshot) }));
    store.dispatch(settleBattle('previous', snapshot));
    expect(store.getState().inventory.money).toBe(0);
    expect(store.getState().battles.active?.settled).toBe(false);
  });
});
