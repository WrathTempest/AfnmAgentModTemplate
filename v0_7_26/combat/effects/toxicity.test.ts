import { describe, expect, test, beforeAll, afterEach, vi } from 'vitest';
import { toxicity } from './toxicity';
import { executeBuff } from './executeBuff';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  buffs: Buff[] = [],
  overrideStats: Partial<CombatStatsMap> = {},
): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'bodyForging',
    realmProgress: 'Early',
    stats: {
      ...zeroStats(),
      hp: 100000,
      maxhp: 100000,
      toxicity: 1000,
      maxtoxicity: 1000,
      critchance: 100,
      critmultiplier: 500,
      ...overrideStats,
    },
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

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
  }) as unknown as CurrentCombatState;

// Mirrors the Toxin Expelling Pill (CombatPillItem in
// src/data/items/pills/combatPills/toxinExpellingPill.ts). The pill creates a
// buff whose onRoundStartEffects contains a `cleanseToxicity` effect with
// `isItem: true`. The original bug was that crit was applied to the cleanse,
// letting a single pill erase 400-500+ toxicity in one round (the bug report
// shows 551 cleansed in one tick). The fix removes the crit roll entirely
// from toxicity() so cleanses are always the flat amount.
const makeToxinExpellingBuff = (): Buff =>
  ({
    name: 'Toxin Expelling (Body Forging)',
    icon: '',
    canStack: true,
    buffType: 'Pill',
    stats: undefined,
    onRoundStartEffects: [
      {
        kind: 'cleanseToxicity',
        amount: { value: 100, stat: undefined, isItem: true },
      },
    ],
    stacks: 1,
  }) as unknown as Buff;

describe('toxicity() never crits (issue #7741)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('cleanseToxicity from an item effect does NOT crit when rolled', () => {
    // Force every crit roll to land so a crit WOULD apply if the gate were
    // absent. Without the fix, this test reproduces the reported bug:
    // toxin expelling pill can crit (and remove massive amounts of toxicity).
    vi.spyOn(Math, 'random').mockReturnValue(0);

    const player = makeEntity([], { toxicity: 1000 });
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const before = player.stats.toxicity;

    // Wrap the buff on the player and execute its onRoundStart effects,
    // which mirrors exactly how the pill's `cleanseToxicity` is invoked in
    // production via executeBuff.
    player.buffs = [makeToxinExpellingBuff()];
    executeBuff(
      player.buffs[0].onRoundStartEffects!,
      player.buffs[0],
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    // The flat amount of 100 was set on the buff. A 500% crit multiplier
    // would have turned that into 500 cleansed. With the fix in place, the
    // amount remains the uncrit 100.
    expect(before - player.stats.toxicity).toBe(100);

    // No "Critical Cleanse" log line should be emitted.
    const critLogs = combatState.combatLog.filter((entry) => {
      const msg = entry.message;
      if (typeof msg === 'string') return false;
      if (!('_translatable' in msg)) return false;
      return (msg as { key: string }).key === ' (Critical Cleanse!)';
    });
    expect(critLogs.length).toBe(0);
  });

  test('cleanseToxicity from a non-item effect does NOT crit (regression guard)', () => {
    // Per Lyeeedar's review: the crit gate must apply to ALL cleanseToxicity
    // effects, not just item-sourced ones. A non-item cleanse (e.g. from a
    // technique) must also avoid crit so the flat amount is the actual output.
    vi.spyOn(Math, 'random').mockReturnValue(0);

    const player = makeEntity([], { toxicity: 1000 });
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const nonItemBuff: Buff = {
      name: 'Non-Item Cleanse Buff',
      icon: '',
      canStack: true,
      buffType: 'Pill',
      stats: undefined,
      onRoundStartEffects: [
        {
          kind: 'cleanseToxicity',
          amount: { value: 100, stat: undefined },
        },
      ],
      stacks: 1,
    } as unknown as Buff;

    player.buffs = [nonItemBuff];
    executeBuff(
      player.buffs[0].onRoundStartEffects!,
      player.buffs[0],
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    // critchance=100 + critmultiplier=500 + a forced crit roll would have
    // produced a 5x multiplier (500 toxicity from 100 base). With the fix,
    // the cleanse is the flat 100.
    expect(1000 - player.stats.toxicity).toBe(100);
  });

  test('toxicity() direct call never crits, even with non-zero critchance/critmultiplier', () => {
    // Direct test of the toxicity() pipeline. The crit roll has been removed
    // entirely from toxicity(), so a high critchance/critmultiplier cannot
    // make the cleanup larger than the flat amount. This is the source-level
    // guarantee that backs the dispatched-effect tests above.
    vi.spyOn(Math, 'random').mockReturnValue(0);

    const player = makeEntity([], { toxicity: 1000 });
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const variables = {
      critchance: 100,
      critmultiplier: 500,
      maxtoxicity: 1000,
    };

    toxicity(100, player, variables as never, combatState, 'combat.test');

    expect(1000 - player.stats.toxicity).toBe(100);

    // No "Critical Cleanse" log line should be emitted.
    const critLogs = combatState.combatLog.filter((entry) => {
      const msg = entry.message;
      if (typeof msg === 'string') return false;
      if (!('_translatable' in msg)) return false;
      return (msg as { key: string }).key === ' (Critical Cleanse!)';
    });
    expect(critLogs.length).toBe(0);
  });

  test('toxicity() direct call with critchance=0 still cleanses the flat amount', () => {
    // Sanity check: a low (or zero) critchance plus the new no-crit behavior
    // simply produces the flat amount. This guards against future regressions
    // that might break the baseline math.
    vi.spyOn(Math, 'random').mockReturnValue(0);

    const player = makeEntity([], { toxicity: 1000 });
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const variables = {
      critchance: 0,
      critmultiplier: 500,
      maxtoxicity: 1000,
    };

    toxicity(100, player, variables as never, combatState, 'combat.test');

    expect(1000 - player.stats.toxicity).toBe(100);
  });
});

/**
 * Added for the Rust port. Case numbers match `self_test` in
 * `rust/combat-sim/src/combat/effects/toxicity.rs`; the cases above are numbered
 * from 101 there.
 *
 * The suite above is entirely about the no-crit fix. None of it touches the sign
 * convention, the two clamps, or the fact that only one of the two directions
 * rounds, which is everything a port has to get right.
 */
describe('toxicity: the port block', () => {
  /** Applies `amount` and reports what actually landed. */
  const apply = (
    amount: number,
    startToxicity: number,
    maxtoxicity: number,
  ): { toxicity: number; messages: number; animations: number; logs: number } => {
    const player = makeEntity([], { toxicity: startToxicity });
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);
    toxicity(amount, player, { maxtoxicity } as never, combatState, 'combat.test');
    return {
      toxicity: player.stats.toxicity,
      messages: player.messages.length,
      animations: player.animations.length,
      logs: combatState.combatLog.length,
    };
  };

  test('a POSITIVE amount cleanses and a NEGATIVE amount gains (case 1)', () => {
    // Both branches run `toxicity -= amount`; the sign is what decides direction.
    // Reading it backwards inverts every toxicity effect in the game.
    expect(apply(100, 500, 1000).toxicity).toBe(400);
    expect(apply(-100, 500, 1000).toxicity).toBe(600);
  });

  test('an amount of exactly 0 does nothing at all (case 2)', () => {
    // Not merely a zero change: no message, no animation, no log entry.
    const result = apply(0, 500, 1000);
    expect(result.toxicity).toBe(500);
    expect(result.messages).toBe(0);
    expect(result.animations).toBe(0);
    expect(result.logs).toBe(0);
  });

  test('a gain is CEILED toward zero; a cleanse is not rounded at all (case 3)', () => {
    // The asymmetry is the trap. Gaining 2.5 gains 2, but cleansing 2.5 cleanses
    // the full 2.5 and leaves a fractional toxicity behind.
    expect(apply(-2.5, 500, 1000).toxicity).toBe(502);
    expect(apply(2.5, 500, 1000).toxicity).toBe(497.5);
  });

  test('a gain clamps at maxtoxicity (case 4)', () => {
    expect(apply(-100, 950, 1000).toxicity).toBe(1000);
  });

  test('a cleanse clamps at zero (case 5)', () => {
    expect(apply(100, 50, 1000).toxicity).toBe(0);
  });

  test('a missing maxtoxicity reads 0, so no gain can land (case 6)', () => {
    // readVar(...) ?? 0, and the clamp then takes the whole gain back. Same shape
    // as the barrier maxbarrier trap: a fixture without the max stat makes an
    // effect look broken when the fixture is what is broken.
    expect(apply(-100, 0, 0).toxicity).toBe(0);
    // A cleanse is unaffected, because its clamp is at zero rather than the max.
    expect(apply(100, 500, 0).toxicity).toBe(400);
  });
});
