/**
 * Validates the Blood Corruption / Blood Reservoir interaction through the REAL
 * combat pipeline (beginRound + advanceRound, exactly as CombatScreen drives it).
 *
 * Design (tooltip + combatImage):
 *   - At end of round, Blood Corruption deals 5% maxhp true damage per net stack.
 *   - 5 Blood Reservoir prevents the damage from 1 Blood Corruption stack.
 *   - The takeDamage-true listener on Blood Corruption opts into the parent
 *     cycle guard bypass (triggerOnSelfTick) so the end-of-round tick grants
 *     Blood Reservoir per the tooltip: "For every 3% health you deal to
 *     yourself as True Damage, gain 1 stack of Blood Reservoir." Because the
 *     listener fires between damageSelf and the consumeSelf that pays for the
 *     blocks, the post-listener reservoir count is what consumeSelf reads; the
 *     tests below pin the resulting numbers.
 *
 * These cases pin the two bugs that were fixed:
 *   Bug 1: reduction used floor(reservoir * 0.05) => needed 20 reservoir per stack.
 *   Bug 2: consume removed (corruption) * 5 reservoir regardless of how much was
 *          present or actually blocked, draining the pool while blocking nothing.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { registerTriggerEffectFunc } from './triggerEffects';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import {
  bloodCorruption,
  bloodReservoir,
  bloodReinforcement,
} from '../../data/techniques/blood/blood';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import type { Technique } from '../../types/technique';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import { beginRound, advanceRound } from '../combatActions';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const MAXHP = 10000; // 1% = 100, 5% = 500. Keeps the arithmetic exact.

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

/** Technique that applies the given Blood Corruption and Blood Reservoir stacks to self. */
const setupTechnique = (corruption: number, reservoir: number): Technique => ({
  name: 'Test: apply BC + Reservoir',
  icon: '',
  type: 'blood',
  effects: [
    { kind: 'buffSelf', buff: bloodCorruption, amount: { value: corruption, stat: undefined } },
    { kind: 'buffSelf', buff: bloodReservoir, amount: { value: reservoir, stat: undefined } },
  ],
});

const makeEntity = (techniques: Technique[]): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: MAXHP, maxhp: MAXHP, power: 1000 },
    stance: { name: 'test', techniques },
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

/** Drain a full round (all steps) and return the final state. */
const drainRound = (state: CurrentCombatState): CurrentCombatState => {
  state = beginRound(state);
  while (state.roundState) {
    state = advanceRound(state);
  }
  return state;
};

const reservoirStacks = (state: CurrentCombatState): number =>
  state.playerState!.buffs.find((b) => b.name === bloodReservoir.name)?.stacks ?? 0;

const corruptionStacks = (state: CurrentCombatState): number =>
  state.playerState!.buffs.find((b) => b.name === bloodCorruption.name)?.stacks ?? 0;

const reinforcementStacks = (state: CurrentCombatState): number =>
  state.playerState!.buffs.find((b) => b.name === bloodReinforcement.name)?.stacks ?? 0;

/** Run a single round that applies the given setup, then resolve end-of-round buffs. */
const runOneRound = (corruption: number, reservoir: number): CurrentCombatState => {
  const player = makeEntity([setupTechnique(corruption, reservoir)]);
  const enemy = makeEnemyEntity();
  return drainRound(makeCombatState(player, enemy));
};

describe('Blood Reservoir blocks Blood Corruption at a 5:1 ratio', () => {
  it('5 reservoir fully blocks 1 corruption stack (no HP loss) and consumes exactly 5', () => {
    // Old bug 1: floor(5 * 0.05) = 0, so nothing blocked and 500 damage taken.
    const state = runOneRound(1, 5);

    expect(state.playerState!.stats.hp).toBe(MAXHP); // damage fully blocked
    expect(reservoirStacks(state)).toBe(0); // the 5 used to block are consumed
    expect(corruptionStacks(state)).toBe(1); // corruption itself is unchanged
  });

  it('insufficient reservoir (3 < 5) blocks nothing; damage grants 2 reservoir', () => {
    // Old bug 2: consume = corruption * 5 = 5 drained all 3 reservoir despite zero
    // blocking. Fixed: blocked = floor(3 / 5) = 0, so nothing is spent on blocking.
    // The takeDamage-true listener grants ceil(5/3) = 2 reservoir for the 5% true
    // damage taken. consumeSelf's variables are the pre-listener snapshot (the
    // eqn read uses the deferred record captured before the listener fired), so
    // its amount is min(1, floor(3/5)) * 5 = 0 and nothing is consumed. Final
    // reservoir = 3 + 2 = 5.
    const state = runOneRound(1, 3);

    expect(state.playerState!.stats.hp).toBe(MAXHP - 500); // full 5% true damage taken
    expect(reservoirStacks(state)).toBe(5); // 3 pre-existing + 2 granted by the listener
  });

  it('partial block (5 reservoir vs 2 corruption) blocks 1 stack, grants 2 from listener, consumes 5', () => {
    // Old bug: floor(5 * 0.05) = 0 blocked nothing => both stacks dealt 1000 damage,
    // and consume = 2 * 5 = 10 drained all 5. Fixed: block 1 (500 dmg).
    // The takeDamage-true listener grants ceil(5/3) = 2 reservoir stacks for the
    // 5% true damage that got through. consumeSelf's pre-listener snapshot sees
    // Blood_Reservoir = 5 so it spends min(2, floor(5/5)) * 5 = 5 (the 5 used to
    // block one stack). Final: 5 + 2 - 5 = 2 reservoir.
    const state = runOneRound(2, 5);

    expect(state.playerState!.stats.hp).toBe(MAXHP - 500); // 1 of 2 stacks gets through
    expect(reservoirStacks(state)).toBe(2); // 5 + 2 granted, 5 consumed
  });
});

describe('Blood Corruption end-of-round damage grants Blood Reservoir (tooltip behaviour)', () => {
  // The Blood Corruption tooltip promises: "For every 3% health you deal to
  // yourself as True Damage, gain 1 stack of Blood Reservoir." This pins the
  // bug where the takeDamage-true listener lived on Blood Corruption itself
  // and was blocked by the parent-cycle guard, so the end-of-round tick never
  // granted any reservoir. The fix opts Blood Corruption's listener into the
  // self-tick bypass via `triggerOnSelfTick`, letting it fire on the corruption
  // tick's own true-damage event.
  it('10 stacks of corruption deal 50% damage and grant 17 reservoir', () => {
    const state = runOneRound(10, 0);

    expect(state.playerState!.stats.hp).toBe(MAXHP - 5000); // 10 * 5% true damage
    // Listener grants ceil(50/3) = 17 for the 50% true damage taken. With 0
    // pre-tick reservoir, consumeSelf's pre-listener snapshot sees 0 and
    // consumes 0. Final reservoir count = 17.
    expect(reservoirStacks(state)).toBe(17);
    expect(corruptionStacks(state)).toBe(10);
  });
});

describe('Blood Reinforcement is consumed even when generated mid-resolution', () => {
  // A priority 1 buff that mimics Symbiotic Parasite: it generates Blood
  // Reinforcement at end of round, before Blood Corruption resolves. Because the
  // round-buff list is snapshotted at the start of resolution, this reinforcement
  // is not in the list, so its own onRound negate never runs. Blood Corruption
  // must therefore remove the reinforcement it spent.
  const brGenerator: Buff = {
    name: 'Test: BR Generator',
    icon: '',
    canStack: true,
    stats: undefined,
    priority: 1,
    stacks: 1,
    onRoundEffects: [
      { kind: 'buffSelf', buff: bloodReinforcement, amount: { value: 85, stat: undefined } },
    ],
  };

  const setupWithGenerator = (corruption: number, reservoir: number): Technique => ({
    name: 'Test: apply BC + Reservoir + BR generator',
    icon: '',
    type: 'blood',
    effects: [
      { kind: 'buffSelf', buff: bloodCorruption, amount: { value: corruption, stat: undefined } },
      { kind: 'buffSelf', buff: bloodReservoir, amount: { value: reservoir, stat: undefined } },
      { kind: 'buffSelf', buff: brGenerator, amount: { value: 1, stat: undefined } },
    ],
  });

  it('mid-resolution reinforcement blocks corruption and is fully removed', () => {
    // BC=240, BLR=775 (covers 155 stacks), BR=85 generated at round end. The 85
    // reinforcement blocks the remaining 85 stacks so no HP is lost, the reservoir
    // is spent on its 155, and the reinforcement is removed rather than carrying over.
    const player = makeEntity([setupWithGenerator(240, 775)]);
    const enemy = makeEnemyEntity();
    const state = drainRound(makeCombatState(player, enemy));

    expect(state.playerState!.stats.hp).toBe(MAXHP); // 155 blocked by reservoir, 85 by reinforcement
    expect(reservoirStacks(state)).toBe(0); // 775 spent (155 stacks * 5)
    expect(reinforcementStacks(state)).toBe(0); // the bug: this used to stay at 85
  });
});
