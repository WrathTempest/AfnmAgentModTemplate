/**
 * Taowu Stance counts Fist hits against health or barrier (#16423).
 * The full-round tests also cover buff damage without an active technique (#5496).
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { registerTriggerEffectFunc } from '../../../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../../../combat/effects/triggerEffectsImpl';
import type { Buff } from '../../../../../types/buff';
import type { CombatEntity } from '../../../../../types/entity';
import type { CurrentCombatState } from '../../../../../types/combat';
import type { Technique } from '../../../../../types/technique';
import { combatStatistics } from '../../../../../types/stat';
import type { CombatStatsMap } from '../../../../../types/stat';
import { beginRound, advanceRound } from '../../../../../combat/combatActions';
import { dealDamage } from '../../../../../combat/effects/dealDamage';
import { damageSelf } from '../../../../../combat/effects/damageSelf';
import { getVariablesFromEntity } from '../../../../../util/getVariablesFromEntity';
import { getTechniqueTypes } from '../../../../../util/techniqueTypes';
import { sinewBoundWrapsS } from '../../../../items/clothing/sinewBoundWraps';
import { adamantPulse } from '../../manual/1/adamantPulse';
import { draconicVengeance } from '../../manual/3/draconicVengeance';
import { taowuStance } from './taowuStance';
import { pinpointDetonation } from '../../4/pinpointDetonation';
import { flickerFist } from '../../5/flickerFist';
import { flow } from '../../flow';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const MAXHP = 10000;

// ============================================================================
// Buff instance helpers
// ============================================================================

/**
 * Build a Taowu Stance buff instance with the given stacks and pre-initialised
 * `internalState.hits`. Two stacks lets the instance survive Taowu's own
 * beforeTechniqueEffects consume (one per technique execution) so the
 * `damageHpOrBarrier-fist` listener is still alive for the damage that follows.
 *
 * Mirrors the shape that `createBuff` produces: a buff instance with `stacks`,
 * `uniqueId`, and `internalState` initialised from `initialState`.
 */
const makeTaowuBuffInstance = (stacks: number, hits: number = 0): Buff => {
  const def = taowuStance.effects.find(
    (e): e is { kind: 'buffSelf'; buff: Buff } & typeof e =>
      e.kind === 'buffSelf' && e.buff.name === 'Taowu Stance',
  );
  if (!def) throw new Error('Taowu Stance buff not found in taowuStance.effects');
  return {
    ...def.buff,
    stacks,
    internalState: { hits },
    uniqueId: 'taowu-test',
  };
};

/** Pinpoint Detonation's crit-proc buff, applied to the player. */
const makePinpointBuffInstance = (): Buff => {
  const def = pinpointDetonation.effects.find(
    (e): e is { kind: 'buffSelf'; buff: Buff } & typeof e =>
      e.kind === 'buffSelf' && e.buff.name === 'Pinpoint Detonation',
  );
  if (!def) throw new Error('Pinpoint Detonation buff not found in pinpointDetonation.effects');
  return {
    ...def.buff,
    stacks: 1,
    uniqueId: 'pinpoint-test',
  };
};

// Lets the player satisfy Pinpoint Detonation's 3-Flow round-start activation (#9285).
const makeFlowInstance = (stacks: number): Buff => ({
  ...flow,
  stacks,
  uniqueId: 'flow-test',
});

/** Flicker Fist's beforeTechniqueEffects damage buff, applied to the player. */
const makeFlickerFistBuffInstance = (stacks: number): Buff => {
  const def = flickerFist.effects.find(
    (e): e is { kind: 'buffSelf'; buff: Buff } & typeof e =>
      e.kind === 'buffSelf' && e.buff.name === 'Flicker Fist',
  );
  if (!def) throw new Error('Flicker Fist buff not found in flickerFist.effects');
  return {
    ...def.buff,
    stacks,
    uniqueId: 'flicker-test',
  };
};

// ============================================================================
// Entity / state helpers (mirrors the layout from src/combat/effects/*.test.ts)
// ============================================================================

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

/** Build a damage technique that always crits (relies on player critchance=100). */
const fistDamageTechnique = (): Technique => ({
  name: 'Test: fist damage',
  icon: '',
  type: 'fist',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1, stat: 'power', upgradeKey: 'power' },
    },
  ],
});

const makePlayerEntity = (techniques: Technique[], buffs: Buff[]): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: {
      ...zeroStats(),
      hp: MAXHP,
      maxhp: MAXHP,
      power: 1000,
      critchance: 100,
      critmultiplier: 200,
    },
    stance: { name: 'test', techniques },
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

const makeEnemyEntity = (): CombatEntity =>
  ({
    entityType: 'Enemy',
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 999999999, maxhp: 999999999, power: 0 },
    stance: { name: 'enemy', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

const makePlayerOwner = () =>
  ({
    stances: [],
    knownTechniques: [],
    forename: 'Test',
    surname: 'Player',
  }) as unknown as import('../../../../../types/entity').PlayerEntity;

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    player: makePlayerOwner(),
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

/** Drain a full round (all queued steps) and return the final state. */
const drainRound = (state: CurrentCombatState): CurrentCombatState => {
  state = beginRound(state);
  while (state.roundState) {
    state = advanceRound(state);
  }
  return state;
};

const taowuHits = (state: CurrentCombatState): number => {
  const buff = state.playerState!.buffs.find((b) => b.name === 'Taowu Stance');
  return buff?.internalState?.hits ?? 0;
};

// ============================================================================
// Tests
// ============================================================================

describe('Fist damage against barriers (issue #16423)', () => {
  const selfBuff = (technique: Technique): Buff => {
    const effect = technique.effects.find((e) => e.kind === 'buffSelf');
    if (effect?.kind !== 'buffSelf') throw new Error(`Missing buff on ${technique.name}`);
    return structuredClone(effect.buff);
  };

  const hit = (technique: Technique, barrier: number, buffs: Buff[]) => {
    const player = makePlayerEntity([technique], [makeTaowuBuffInstance(2), ...buffs]);
    const enemy = makeEnemyEntity();
    enemy.stats.barrier = enemy.stats.maxbarrier = barrier;
    const state = makeCombatState(player, enemy);
    dealDamage(
      1000,
      getVariablesFromEntity(player, enemy),
      player,
      enemy,
      [],
      technique.name,
      technique.icon,
      undefined,
      state,
      undefined,
      getTechniqueTypes(technique),
      [],
      technique,
      'test',
      false,
    );
    return state;
  };

  it.each([1500, 1000, 400, 0])('counts one hit against %i barrier once', (barrier) => {
    const wrath = selfBuff(draconicVengeance);
    const wraps = structuredClone(sinewBoundWrapsS.buffs![0].buff);
    wraps.internalState = { storedDamage: 0 };
    const state = hit(draconicVengeance, barrier, [wrath, wraps]);
    const buffs = state.playerState!.buffs;

    expect(taowuHits(state)).toBe(1);
    expect(buffs.find((b) => b.name === wrath.name)?.stacks).toBe(2);
    expect(buffs.find((b) => b.name === wraps.name)?.internalState?.storedDamage).toBe(
      Math.max(0, 1000 - barrier) * 0.1,
    );
  });

  it('counts a hybrid hit and the Adamant Pulse follow-up against a barrier', () => {
    const state = hit({ ...fistDamageTechnique(), type: ['celestial', 'fist'] }, 10000, [
      selfBuff(adamantPulse),
    ]);
    expect(taowuHits(state)).toBe(2);
    expect(state.playerState!.stats.temphp).toBeGreaterThan(0);
  });

  it('ignores barrier hits from other schools', () => {
    expect(taowuHits(hit({ ...fistDamageTechnique(), type: 'weapon' }, 2000, []))).toBe(0);
  });

  it('credits barrier damage from an affliction to its applier only', () => {
    const player = makePlayerEntity([], [makeTaowuBuffInstance(2)]);
    const enemy = makeEnemyEntity();
    enemy.stats.barrier = enemy.stats.maxbarrier = 10000;
    enemy.buffs.push(makeTaowuBuffInstance(2));
    const state = makeCombatState(player, enemy);
    const buff = makeFlickerFistBuffInstance(1);
    damageSelf(
      1000,
      getVariablesFromEntity(enemy, player),
      enemy,
      player,
      undefined,
      state,
      buff.name,
      buff.icon,
      undefined,
      [],
      undefined,
      player,
      'test',
      buff,
    );
    expect(taowuHits(state)).toBe(1);
    expect(enemy.buffs[0].internalState?.hits).toBe(0);
  });
});

describe('Taowu Stance counts buff-driven Fist damage', () => {
  it('counts the technique main hit AND Pinpoint Detonation crit proc damage', () => {
    const player = makePlayerEntity([fistDamageTechnique()], [
      makeTaowuBuffInstance(2),
      makePinpointBuffInstance(),
      makeFlowInstance(3),
    ]);
    const state = drainRound(makeCombatState(player, makeEnemyEntity()));

    expect(taowuHits(state)).toBe(2);
  });

  it('counts the technique main hit AND Flicker Fist beforeTechniqueEffects damage', () => {
    // Apply Flicker Fist's buff with 2 stacks so it survives its own
    // before-tech consume (one per technique execution).
    const player = makePlayerEntity([fistDamageTechnique()], [
      makeTaowuBuffInstance(2),
      makeFlickerFistBuffInstance(2),
    ]);
    const state = drainRound(makeCombatState(player, makeEnemyEntity()));

    // Main fist damage + Flicker Fist's before-tech damage both count.
    expect(taowuHits(state)).toBeGreaterThanOrEqual(2);
  });
});
