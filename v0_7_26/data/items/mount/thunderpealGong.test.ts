/**
 * The Gathering Peal is the only mount effect that holds internal state and the only one that pays
 * out on a round rhythm, so the parts worth proving are the ones a comment cannot guarantee:
 *
 *  - a hit taken adds a stack, and stacks accumulate across rounds;
 *  - the burst lands on the FIFTH round, not the sixth (it depends on `setState` writing back into
 *    the live scope so the conditions under it read the incremented round count);
 *  - the burst hits the OPPONENT, not the rider (round effects run source=holder, target=opponent);
 *  - both counters reset afterwards, so it counts again from zero.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { executeBuff } from '../../../combat/effects/executeBuff';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { combatStatistics } from '../../../types/stat';
import type { CombatStatsMap } from '../../../types/stat';
import type { CombatEntity } from '../../../types/entity';
import type { Buff } from '../../../types/buff';
import type { CurrentCombatState } from '../../../types/combat';
import { thunderpealGongIII, thunderpealGongIVS } from './thunderpealGong';
import { resonantTempestGong } from './resonantTempestGong';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = []): CombatEntity =>
  ({
    entityType: 'Player',
    image: 'img',
    realm: 'mundane',
    realmProgress: 'Early',
    // The burst scales on artefactpower, so that is the stat the rig has to carry.
    stats: { ...zeroStats(), hp: 1e9, maxhp: 1e9, power: 1000, artefactpower: 1000 },
    stance: { name: '', techniques: [] },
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

const state = () => ({ combatLog: [], roundNum: 1 }) as unknown as CurrentCombatState;

/** The Gathering Peal the gong equips, cloned so no case mutates the shared definition. */
const gatheringPeal = (gong: typeof thunderpealGongIII): Buff =>
  structuredClone(gong.buffs![0].buff);

/** Drives the buff the way combat does: the holder is `source`, the opponent is `target`. */
const rig = (gong: typeof thunderpealGongIII) => {
  const peal = gatheringPeal(gong);
  const rider = makeEntity([peal]);
  const opponent = makeEntity();

  const takeHit = () =>
    executeBuff(
      peal.triggeredBuffEffects!.find((t) => t.trigger === 'takeDamage')!.effects,
      peal,
      rider,
      opponent,
      state(),
      [],
    );
  const endRound = () => executeBuff(peal.onRoundEffects!, peal, rider, opponent, state(), []);
  const held = () => peal.internalState ?? {};

  return { peal, rider, opponent, takeHit, endRound, held };
};

/** Fresh state seeded the way createBuff would from `initialState`. */
const seed = (peal: Buff) => {
  peal.internalState = { rings: 0, tolls: 0 };
};

describe('Thunderpeal Gong: counting the hits', () => {
  it('adds a stack for every hit the rider takes', () => {
    const { peal, takeHit, held } = rig(thunderpealGongIII);
    seed(peal);
    for (let i = 0; i < 4; i++) takeHit();
    expect(held().rings).toBe(4);
  });

  it('keeps the stacks across rounds while the count is still building', () => {
    const { peal, takeHit, endRound, held } = rig(thunderpealGongIII);
    seed(peal);
    takeHit();
    endRound();
    takeHit();
    endRound();
    expect(held().rings).toBe(2);
    expect(held().tolls).toBe(2);
  });
});

describe('Thunderpeal Gong: the burst', () => {
  it('holds until the fifth round, then bursts', () => {
    const { peal, opponent, takeHit, endRound } = rig(thunderpealGongIVS);
    seed(peal);
    for (let i = 0; i < 3; i++) takeHit();

    const before = opponent.stats.hp;
    for (let i = 0; i < 4; i++) endRound();
    // Only four rounds elapsed, so the count is still held.
    expect(opponent.stats.hp).toBe(before);

    endRound();
    expect(opponent.stats.hp).toBeLessThan(before);
  });

  it('deals damage per stack, so a longer beating hits harder', () => {
    const damageAfter = (hits: number): number => {
      const { peal, opponent, takeHit, endRound } = rig(thunderpealGongIVS);
      seed(peal);
      for (let i = 0; i < hits; i++) takeHit();
      const before = opponent.stats.hp;
      for (let i = 0; i < 5; i++) endRound();
      return before - opponent.stats.hp;
    };

    const light = damageAfter(4);
    const heavy = damageAfter(12);
    expect(light).toBeGreaterThan(0);
    // Three times the stacks, three times the damage.
    expect(heavy).toBeCloseTo(light * 3, -1);
  });

  it('bursts against the opponent and never against the rider', () => {
    const { peal, rider, opponent, takeHit, endRound } = rig(thunderpealGongIVS);
    seed(peal);
    for (let i = 0; i < 6; i++) takeHit();
    const riderBefore = rider.stats.hp;

    for (let i = 0; i < 5; i++) endRound();
    expect(opponent.stats.hp).toBeLessThan(1e9);
    expect(rider.stats.hp).toBe(riderBefore);
  });

  it('resets afterwards, so it counts again from zero', () => {
    const { peal, takeHit, endRound, held } = rig(thunderpealGongIVS);
    seed(peal);
    for (let i = 0; i < 6; i++) takeHit();
    for (let i = 0; i < 5; i++) endRound();

    expect(held().rings).toBe(0);
    expect(held().tolls).toBe(0);
  });

  it('does nothing on the burst when no hit ever landed', () => {
    const { peal, opponent, endRound } = rig(thunderpealGongIVS);
    seed(peal);
    const before = opponent.stats.hp;
    for (let i = 0; i < 5; i++) endRound();
    expect(opponent.stats.hp).toBe(before);
  });
});

describe('Resonant Tempest Gong: barrier on the burst', () => {
  it('grants barrier to the rider using the hit count before resetting it', () => {
    const { peal, rider, opponent, takeHit, endRound, held } = rig(resonantTempestGong);
    seed(peal);
    rider.stats.maxbarrier = 10000;
    for (let i = 0; i < 3; i++) takeHit();
    for (let i = 0; i < 4; i++) endRound();
    expect(rider.stats.barrier).toBe(0);
    endRound();
    expect(rider.stats.barrier).toBe(600);
    expect(opponent.stats.barrier).toBe(0);
    expect(opponent.stats.hp).toBeLessThan(1e9);
    expect(held()).toEqual({ rings: 0, tolls: 0 });
    for (let i = 0; i < 5; i++) endRound();
    expect(rider.stats.barrier).toBe(600);
  });
});
