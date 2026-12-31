/**
 * The triggerEffectsImpl CASCADE: who gets to react to a trigger, in what order,
 * and what stops a reaction re-entering itself forever.
 *
 * `triggerEffectsImpl.test.ts` already covers this file from the outside. This
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff, BuffEffect } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = []): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 100 },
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

const state = (player: CombatEntity, enemy: CombatEntity) =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
  }) as unknown as CurrentCombatState;

/** `damageSelf`, so a reaction's arrival is readable as HP on its own holder. */
const selfHit = (value: number): BuffEffect =>
  ({ kind: 'damageSelf', amount: { value, stat: undefined }, damageType: 'true' }) as BuffEffect;

const listener = (name: string, value: number, extra: Partial<Buff> = {}): Buff =>
  ({
    name,
    icon: '',
    canStack: true,
    stats: undefined,
    stacks: 1,
    triggeredBuffEffects: [{ trigger: 'pulse', effects: [selfHit(value)] }],
    ...extra,
  }) as unknown as Buff;

const fire = (
  sourceBuffs: Buff[],
  targetBuffs: Buff[] = [],
  parentBuffs: string[] = [],
): { blocked: boolean; sourceLost: number; targetLost: number } => {
  const source = makeEntity(sourceBuffs);
  const target = makeEntity(targetBuffs);
  const before = { s: source.stats.hp, t: target.stats.hp };
  const blocked = triggerEffectsImpl(
    'pulse',
    source,
    target,
    state(source, target),
    parentBuffs,
    undefined,
    undefined,
    'p',
  );
  return {
    blocked,
    sourceLost: before.s - source.stats.hp,
    targetLost: before.t - target.stats.hp,
  };
};

describe('triggerEffectsImpl: the cascade', () => {
  it('returns false and does nothing when nobody listens (case 1)', () => {
    const r = fire([]);
    expect(r.blocked).toBe(false);
    expect(r.sourceLost).toBe(0);
  });

  it('runs a source listener (case 2)', () => {
    expect(fire([listener('A', 10)]).sourceLost).toBe(10);
  });

  it('runs every matching source listener (case 3)', () => {
    expect(fire([listener('A', 10), listener('B', 20)]).sourceLost).toBe(30);
  });

  it('lets a blocker return true and pre-empt the listeners (case 4)', () => {
    // The blocker returns immediately, so A never reacts.
    const blocker = {
      name: 'Ward',
      icon: '',
      canStack: true,
      stats: undefined,
      stacks: 1,
      blockTriggerEffects: [{ trigger: 'pulse', effects: [selfHit(5)] }],
    } as unknown as Buff;
    const r = fire([blocker, listener('A', 10)]);
    expect(r.blocked).toBe(true);
    // The blocker's OWN effects still run; the listener's do not.
    expect(r.sourceLost).toBe(5);
  });

  it('skips a blocker already on the chain under its -blocker key (case 5)', () => {
    const blocker = {
      name: 'Ward',
      icon: '',
      canStack: true,
      stats: undefined,
      stacks: 1,
      blockTriggerEffects: [{ trigger: 'pulse', effects: [selfHit(5)] }],
    } as unknown as Buff;
    const r = fire([blocker, listener('A', 10)], [], ['Ward-blocker']);
    expect(r.blocked).toBe(false);
    expect(r.sourceLost).toBe(10);
  });

  it('applies the self-trigger guard by buff name (case 6)', () => {
    // A buff already on the parent chain cannot react to a trigger its own
    // effects produced.
    expect(fire([listener('A', 10)], [], ['A']).sourceLost).toBe(0);
  });

  it('lets triggerOnSelfTick bypass the self-trigger guard (case 7)', () => {
    const opted = {
      name: 'A',
      icon: '',
      canStack: true,
      stats: undefined,
      stacks: 1,
      triggeredBuffEffects: [
        { trigger: 'pulse', effects: [selfHit(10)], triggerOnSelfTick: true },
      ],
    } as unknown as Buff;
    expect(fire([opted], [], ['A']).sourceLost).toBe(10);
  });

  it('skips a listener at zero stacks (case 8)', () => {
    expect(fire([listener('A', 10, { stacks: 0 })]).sourceLost).toBe(0);
  });

  it('runs an opponent listener with the LISTENER as source (case 9)', () => {
    // listenToOpponent reacts to what happened on the other side, and its effects
    // land on its own holder, not on the entity that fired the trigger.
    const opponentListener = {
      name: 'Thorns',
      icon: '',
      canStack: true,
      stats: undefined,
      stacks: 1,
      triggeredBuffEffects: [
        { trigger: 'pulse', effects: [selfHit(10)], listenToOpponent: true },
      ],
    } as unknown as Buff;
    const r = fire([], [opponentListener]);
    expect(r.targetLost).toBe(10);
    expect(r.sourceLost).toBe(0);
  });

  it('lets an opponent-only listener ignore its holder\'s trigger (case 11)', () => {
    const opponentOnly = {
      name: 'Thief',
      icon: '',
      canStack: true,
      stats: undefined,
      stacks: 1,
      triggeredBuffEffects: [
        {
          trigger: 'pulse',
          effects: [selfHit(10)],
          listenToSelf: false,
          listenToOpponent: true,
        },
      ],
    } as unknown as Buff;

    expect(fire([opponentOnly]).sourceLost).toBe(0);
    expect(fire([], [opponentOnly]).targetLost).toBe(10);
  });

  it('dedups an opponent listener within one subtree (case 10)', () => {
    const opponentListener = {
      name: 'Thorns',
      icon: '',
      canStack: true,
      stats: undefined,
      stacks: 1,
      triggeredBuffEffects: [
        { trigger: 'pulse', effects: [selfHit(10)], listenToOpponent: true },
      ],
    } as unknown as Buff;
    // Its per-listener dedup key already on the chain stops a second reaction.
    expect(fire([], [opponentListener], ['Thorns-opponent-0']).targetLost).toBe(0);
    expect(fire([], [opponentListener], []).targetLost).toBe(10);
  });

  /**
   * A blocker's `condition` had no coverage anywhere, and it is the one place in
   * this file that builds a variable scope. That scope is
   * `getVariablesFromEntity(source).child({ ...internalState, stacks })`, a third
   * layer shape: neither amplifier's `{ amount, stacks }` nor the interceptor's
   * `{ damage }`.
   *
   * `hemostaticWard` is the shipping example. It blocks `bloodCorruptionTick` on
   * `cooldown == 0`, where `cooldown` lives in the buff's own internalState, and
   * its effects then set the cooldown so the block cannot repeat.
   */
  const ward = (condition: string, internalState: Record<string, number>, stacks = 1): Buff =>
    ({
      name: 'Ward',
      icon: '',
      canStack: true,
      stats: undefined,
      stacks,
      internalState,
      blockTriggerEffects: [
        {
          trigger: 'pulse',
          condition: { kind: 'condition', condition },
          effects: [selfHit(5)],
        },
      ],
    }) as unknown as Buff;

  it('gates a blocker on its condition (case 12)', () => {
    // Passing: the trigger is blocked and only the blocker's own effects run.
    const passing = fire([ward('cooldown == 0', { cooldown: 0 }), listener('A', 10)]);
    expect(passing.blocked).toBe(true);
    expect(passing.sourceLost).toBe(5);

    // Failing: the blocker is skipped entirely, so the listener reacts instead.
    const failing = fire([ward('cooldown == 0', { cooldown: 2 }), listener('A', 10)]);
    expect(failing.blocked).toBe(false);
    expect(failing.sourceLost).toBe(10);
  });

  it("reads the blocker's own internalState through the layer (case 13)", () => {
    // The key is not an entity variable; it exists only because the layer wrote
    // it. Without the spread it would resolve to 0 and `charges > 1` would fail.
    expect(fire([ward('charges > 1', { charges: 3 })]).blocked).toBe(true);
    expect(fire([ward('charges > 1', { charges: 1 })]).blocked).toBe(false);
  });

  it('writes `stacks` LAST, so it beats an internalState key of that name (case 14)', () => {
    // `{ ...internalState, stacks }` puts stacks after the spread. A buff whose
    // internalState happens to carry `stacks` does not shadow the real count.
    // Reversing the two would read 99 here and block.
    expect(fire([ward('stacks > 50', { stacks: 99 }, 1)]).blocked).toBe(false);
    expect(fire([ward('stacks > 50', { stacks: 0 }, 60)]).blocked).toBe(true);
  });

  it('lets reactToEveryTrigger re-fire up to a bounded depth (case 11)', () => {
    const eager = {
      name: 'Prophetic',
      icon: '',
      canStack: true,
      stats: undefined,
      stacks: 1,
      reactToEveryTrigger: true,
      triggeredBuffEffects: [
        { trigger: 'pulse', effects: [selfHit(10)], listenToOpponent: true },
      ],
    } as unknown as Buff;
    const key = 'Prophetic-opponent-0';
    // One prior occurrence no longer blocks it, unlike case 10.
    expect(fire([], [eager], [key]).targetLost).toBe(10);
    // Nine deep is the cap.
    expect(fire([], [eager], Array(9).fill(key)).targetLost).toBe(0);
    expect(fire([], [eager], Array(8).fill(key)).targetLost).toBe(10);
  });
});
