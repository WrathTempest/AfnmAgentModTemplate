/**
 * Regression test for issue #7418: Remnant Cycle (3-stage cycling buff)
 * only reaches stage 1 and 2.
 *
 * The screenshot shows the stack count oscillating between 1 and 2 forever,
 * never reaching 3. This test asserts that the Remnant Cycle buff (using the
 * two-`add` pattern) cycles correctly 1 → 2 → 3 → 1 → 2 → 3.
 *
 * The two-`add` pattern uses explicit conditions on the current stacks, which
 * is more robust than the previous single-`add` with `additiveEqn` pattern
 * that read `Remnant_Cycle` via the aggregation system.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { registerTriggerEffectFunc } from './triggerEffects';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { executeBuff } from './executeBuff';
import { beginRound, advanceRound } from '../combatActions';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import {
  culminatingDestruction,
  endlessExpansePower,
  unsustainableRush,
} from '../../data/techniques/none/starObservers/starBuffs';
import {
  wovenRemnant,
  wovenRemnantPlus,
  wovenRemnantSIV,
  wovenRemnantUV,
} from '../../data/items/clothing/wovenRemnants';

beforeAll(() => {
  registerExecuteBuffFunc(executeBuff);
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const REMNANT_CYCLE = 'Remnant Cycle';

const makeRemnantCycle = (): Buff =>
  ({
    name: REMNANT_CYCLE,
    icon: '',
    canStack: true,
    stats: undefined,
    stacks: 1,
    maxStacks: 3,
    onRoundStartEffects: [
      {
        kind: 'buffSelf',
        condition: { kind: 'buff', buff: 'self', mode: 'equal', count: 1 },
        buff: culminatingDestruction,
        amount: { value: 1, stat: undefined },
      },
      {
        kind: 'buffSelf',
        condition: { kind: 'buff', buff: 'self', mode: 'equal', count: 2 },
        buff: endlessExpansePower,
        amount: { value: 1, stat: undefined },
      },
      {
        kind: 'buffSelf',
        condition: { kind: 'buff', buff: 'self', mode: 'equal', count: 3 },
        buff: unsustainableRush,
        amount: { value: 1, stat: undefined },
      },
      {
        kind: 'add',
        condition: { kind: 'buff', buff: 'self', mode: 'less', count: 3 },
        amount: { value: 1, stat: undefined },
      },
      {
        kind: 'add',
        condition: { kind: 'buff', buff: 'self', mode: 'equal', count: 3 },
        amount: { value: -2, stat: undefined },
      },
    ],
  }) as unknown as Buff;

const makeEntity = (entityType: 'Player' | 'Enemy', buffs: Buff[]): CombatEntity =>
  ({
    entityType,
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 999999, maxhp: 999999, power: 0 },
    stance: { name: 'test', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs,
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

const makePlayerEntity = () =>
  ({
    stances: [],
    knownTechniques: [],
    forename: 'Test',
    surname: 'Player',
  }) as unknown as import('../../types/entity').PlayerEntity;

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    player: makePlayerEntity(),
    playerState: player,
    enemyState: enemy,
    breakthrough: undefined,
    enemies: [],
    foughtEnemies: [],
    allPhases: [],
    currentPhase: 0,
    phaseTransitioning: false,
    playerStanceData: {
      playerStanceIndex: 0,
      usedPlayerStanceOpeners: [],
      lastPlayerStance: '',
      lastCycleKey: undefined,
    },
    lastEnemyStance: undefined,
    roundNum: 0,
    consumedPills: 0,
    pillTracking: {},
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
    playerEffectTracking: {},
    enemyEffectTracking: {},
    stanceTracking: {},
    partyStanceTracking: {},
    combatLog: [],
    loot: [],
    kills: [],
    qi: 0,
    precalculatedLoot: [],
    lootBurstTriggered: false,
    lootBurstQueue: [],
    combatState: undefined,
    permanentStatChanges: {},
  }) as unknown as CurrentCombatState;

const drainRound = (state: CurrentCombatState): CurrentCombatState => {
  state = beginRound(state);
  while (state.roundState) {
    state = advanceRound(state);
  }
  return state;
};

const stacksOf = (entity: CombatEntity): number => {
  const b = entity.buffs.find((e) => e.name === REMNANT_CYCLE);
  return b?.stacks ?? 0;
};

describe('Remnant Cycle - 3-stage cycling (issue #7418)', () => {
  it('progresses 1 -> 2 -> 3 -> 1 -> 2 -> 3 across successive rounds', () => {
    const buff = makeRemnantCycle();
    const player = makeEntity('Player', [{ ...buff, uniqueId: REMNANT_CYCLE }]);
    const enemy = makeEntity('Enemy', []);
    let state = makeCombatState(player, enemy);

    const expected = [2, 3, 1, 2, 3, 1];
    for (let i = 0; i < expected.length; i++) {
      state = drainRound(state);
      const stacks = stacksOf(state.playerState!);
      expect(stacks, `round ${i + 1} end stacks`).toBe(expected[i]);
    }
  });

  it('wovenRemnant clothing buff cycles correctly (regression)', () => {
    const remBuff = wovenRemnant.buffs![0].buff;
    const buff: Buff = { ...remBuff, stacks: 1, uniqueId: REMNANT_CYCLE } as unknown as Buff;
    const player = makeEntity('Player', [buff]);
    const enemy = makeEntity('Enemy', []);
    let state = makeCombatState(player, enemy);

    const expected = [2, 3, 1, 2, 3, 1];
    for (let i = 0; i < expected.length; i++) {
      state = drainRound(state);
      const stacks = stacksOf(state.playerState!);
      expect(stacks, `wovenRemnant round ${i + 1} end stacks`).toBe(expected[i]);
    }
  });

  it('wovenRemnantPlus clothing buff cycles correctly (regression)', () => {
    const remBuff = wovenRemnantPlus.buffs![0].buff;
    const buff: Buff = { ...remBuff, stacks: 1, uniqueId: REMNANT_CYCLE } as unknown as Buff;
    const player = makeEntity('Player', [buff]);
    const enemy = makeEntity('Enemy', []);
    let state = makeCombatState(player, enemy);

    const expected = [2, 3, 1, 2, 3, 1];
    for (let i = 0; i < expected.length; i++) {
      state = drainRound(state);
      const stacks = stacksOf(state.playerState!);
      expect(stacks, `wovenRemnantPlus round ${i + 1} end stacks`).toBe(expected[i]);
    }
  });

  it('wovenRemnantSIV clothing buff cycles correctly (regression)', () => {
    const remBuff = wovenRemnantSIV.buffs![0].buff;
    const buff: Buff = { ...remBuff, stacks: 1, uniqueId: REMNANT_CYCLE } as unknown as Buff;
    const player = makeEntity('Player', [buff]);
    const enemy = makeEntity('Enemy', []);
    let state = makeCombatState(player, enemy);

    const expected = [2, 3, 1, 2, 3, 1];
    for (let i = 0; i < expected.length; i++) {
      state = drainRound(state);
      const stacks = stacksOf(state.playerState!);
      expect(stacks, `wovenRemnantSIV round ${i + 1} end stacks`).toBe(expected[i]);
    }
  });

  it('wovenRemnantUV clothing buff cycles correctly (regression)', () => {
    const remBuff = wovenRemnantUV.buffs![0].buff;
    const buff: Buff = { ...remBuff, stacks: 1, uniqueId: REMNANT_CYCLE } as unknown as Buff;
    const player = makeEntity('Player', [buff]);
    const enemy = makeEntity('Enemy', []);
    let state = makeCombatState(player, enemy);

    const expected = [2, 3, 1, 2, 3, 1];
    for (let i = 0; i < expected.length; i++) {
      state = drainRound(state);
      const stacks = stacksOf(state.playerState!);
      expect(stacks, `wovenRemnantUV round ${i + 1} end stacks`).toBe(expected[i]);
    }
  });
});