/**
 * Pins the Symbiotic Parasite end-of-round upkeep math through the REAL combat
 * pipeline (beginRound + advanceRound, exactly as CombatScreen drives it).
 *
 * Design (`symbioticParasiteBuff.onRoundEffects` in `symbioticParasite.ts`):
 *   - priority 1 (runs BEFORE Fragrant Blossom's priority-0 halving decay)
 *   - Per stack, convert 2 Fragrant Blossom to 2 Blood Reinforcement.
 *   - Parasite self-negates when `stacks * 2 > Fragrant Blossom`.
 *
 * The 2-FB-per-stack consume is intentional (the 2 -> 1 cost the technique is
 * balanced around). These tests pin three observable behaviours the PR title's
 * "last tech slot might be quite bugged" hypothesis was worried about:
 *
 *   1. Starve-and-die: with no FB the parasite negates on round 1's tick.
 *   2. Slot-agnostic: the parasite fires identically at slot 0 and slot 5 (the
 *      last slot at coreFormation).
 *   3. The end-of-round ticks once per round and applies the consume exactly
 *      `stacks * 2` Fragrant Blossom (i.e. one round's worth of consume per
 *      round, no double-tick from buildRoundState / runRoundBuffsForEntity).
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
import { symbioticParasite } from './symbioticParasite';
import { fragrantBlossom } from '../../../blossom/blossom';
import { bloodReinforcement } from '../../../blood/blood';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const MAXHP = 10000;

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

/**
 * A technique whose only effect is to apply 1 stack of Symbiotic Parasite to
 * self. Models a parasitic stance slot: the slot fires once per round so the
 * parasite accumulates by 1 each round.
 */
const parasiteTechnique: Technique = {
  name: 'Test: Symbiotic Parasite slot',
  icon: '',
  type: 'blossom',
  effects: [symbioticParasite.effects[0]],
};

/**
 * Wait technique used to pad stance slots. Mirrors the waitTechnique from
 * `src/data/techniques/none/waitTechnique.ts` so we can verify the parasite at
 * the last slot fires identically to slot 0.
 */
const waitTechnique: Technique = {
  name: 'Wait',
  icon: '',
  type: 'none',
  effects: [],
};

/**
 * Pre-seed the player entity with `fbStacks` Fragrant Blossom so the test can
 * drive a known opening pool.
 */
const fbBuffInstance = (fbStacks: number): Buff => ({
  ...fragrantBlossom,
  stacks: fbStacks,
  uniqueId: 'fb-test-seed',
});

const makePlayer = (
  fbStacks: number,
  techniquesPerStance: Technique[] = [parasiteTechnique],
): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: MAXHP, maxhp: MAXHP, power: 0 },
    stance: { name: 'test', techniques: techniquesPerStance },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [fbBuffInstance(fbStacks)],
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

const makeEnemy = (): CombatEntity =>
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

/** Drain a single round (beginRound + advanceRound until roundState is empty). */
const drainRound = (state: CurrentCombatState): CurrentCombatState => {
  state = beginRound(state);
  while (state.roundState) {
    state = advanceRound(state);
  }
  return state;
};

/** Run N rounds against an open enemy (which never dies here). */
const runNRounds = (
  player: CombatEntity,
  enemy: CombatEntity,
  rounds: number,
): CurrentCombatState => {
  let state = makeCombatState(player, enemy);
  for (let i = 0; i < rounds; i++) {
    state = drainRound(state);
    if (state.playerState!.stats.hp <= 0) {
      throw new Error(`Player died on round ${i + 1}`);
    }
  }
  return state;
};

const parasiteStacks = (state: CurrentCombatState): number =>
  state.playerState!.buffs.find((b) => b.name === 'Symbiotic Parasite')?.stacks ?? 0;

const fragrantBlossomStacks = (state: CurrentCombatState): number =>
  state.playerState!.buffs.find((b) => b.name === fragrantBlossom.name)?.stacks ?? 0;

const reinforcementStacks = (state: CurrentCombatState): number =>
  state.playerState!.buffs.find((b) => b.name === bloodReinforcement.name)?.stacks ?? 0;

describe('Symbiotic Parasite end-of-round upkeep (PR #7190)', () => {
  it('starves and self-negates when there is no Fragrant Blossom to consume', () => {
    // `stacks * 2 > FB`: opening FB = 0 means `1*2 > 0` is true on round 1's
    // end-of-round tick, so the negate fires and the buff is gone before
    // round 2 starts. The first cast still adds 1 stack mid-round 1, then it
    // negates at end of round 1.
    const state = runNRounds(makePlayer(0), makeEnemy(), 2);

    expect(parasiteStacks(state)).toBe(0);
    expect(reinforcementStacks(state)).toBe(0);
  });

  it('partially sustains from a small FB pool: round 1 gate is `2 > 3` (false)', () => {
    // FB = 3. Round 1: cast -> 1 stack; gate `1*2 > 3` = false, parasite stays
    // and consumes 2 FB; FB = 1, then halving decay (ceil(1/2) = 1) -> FB = 0.
    // Parasite survives at 1 stack. Round 2 would do `2*2 > 0` (true) and
    // negate, so the test stops after round 1.
    const state = runNRounds(makePlayer(3), makeEnemy(), 1);

    expect(parasiteStacks(state)).toBe(1);
    expect(fragrantBlossomStacks(state)).toBe(0);
  });

  it('end-of-round tick fires exactly once per round: consume is `stacks * 2`', () => {
    // 6 slots of parasite in a single stance = 6 casts in round 1. End-of-round
    // sees stacks=6, gate `6*2=12 > 60` = false. Consume 12 FB. FB = 48, then
    // halve ceil(24) = 24 -> FB = 24. Parasite = 6 after round 1.
    const sixParasites = Array.from({ length: 6 }, () => parasiteTechnique);
    const state = runNRounds(makePlayer(60, sixParasites), makeEnemy(), 1);

    expect(parasiteStacks(state)).toBe(6);
    expect(fragrantBlossomStacks(state)).toBe(24); // 60 - 12 - 24 = 24
  });

  it('slot position does not change behaviour: parasite at slot 5 (last) matches slot 0', () => {
    // Sanity check for the PR title's "last tech slot might be quite bugged"
    // framing. Pad the other 5 slots with the wait technique, put the parasite
    // at the named slot, and verify the resulting stack count + FB are
    // identical to slot 0. If slot 5 were skipped or re-ticked, this would
    // diverge.
    const makePlayerAtSlot = (slot: number): CombatEntity =>
      makePlayer(
        60,
        Array.from({ length: 6 }, (_, i) => (i === slot ? parasiteTechnique : waitTechnique)),
      );

    const at0 = runNRounds(makePlayerAtSlot(0), makeEnemy(), 1);
    const at5 = runNRounds(makePlayerAtSlot(5), makeEnemy(), 1);

    expect(parasiteStacks(at0)).toBe(parasiteStacks(at5));
    expect(fragrantBlossomStacks(at0)).toBe(fragrantBlossomStacks(at5));
  });
});