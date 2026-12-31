import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { executeTechnique } from '../executeTechnique';
import { registerTriggerEffectFunc } from './triggerEffects';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { Technique } from '../../types/technique';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

// Build a minimal CombatEntity. The shape mirrors forgeShardCannonAggregation
// and harbingersSight: every test in this file derives a player / enemy pair
// from a zeroed CombatStatsMap and only overrides the stats it cares about.
const makeEntity = (overrideStats: Partial<CombatStatsMap> = {}): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 100, ...overrideStats },
    stance: { name: 'test', techniques: [] },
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

const makeRoundState = () => ({ techniques: [], used: [], doneUltimate: false });

// Synthetic technique: N identical damage effects, each scaling off `power`
// with `value: 1`, so per-hit damage == caster's effective `power`. Total
// damage is the per-hit figure multiplied by hits, which lets us read the
// crit mastery multiplier directly off enemy.stats.hp.
const makeHitNTimes = (hits: number): Technique => ({
  name: `Test: Hit ${hits}x`,
  icon: '',
  type: 'weapon',
  realm: 'coreFormation',
  effects: Array.from({ length: hits }, () => ({
    kind: 'damage',
    amount: { value: 1, stat: 'power' as const },
  })),
});

const countLogEntries = (combatState: CurrentCombatState, key: string): number =>
  combatState.combatLog.filter((e) => {
    const msg = e.message;
    if (typeof msg === 'string') return false;
    // Both TranslatableString and TranslatablePlural carry a `key` field.
    // Narrow with `_translatable` and read it through a typed local.
    if (!('_translatable' in msg)) return false;
    const k = (msg as { key: string }).key;
    return k === key;
  }).length;

// Verifies the mastery-once-per-technique fixes:
//   * a24b0b9 drops the per-effect mastery loop (the original #7102 stacking bug)
//   * d08924f preserves mastery critchance / critmultiplier on the fresh
//     per-effect variables scope (the follow-up regression)
// Each test is annotated with which bug it pins down so the suite doubles as
// a record of the regressions it prevents.
describe('executeTechnique - mastery applied once per technique', () => {
  beforeEach(() => {
    // Force every crit roll to land so crit-mastery tests are deterministic.
    // calculateOvercrit checks `Math.random() * 100 < critChance`; 0.5 always
    // crits whenever critChance > 50.
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('Power mastery boost log appears once per technique, not once per hit (#7102)', () => {
    // Original bug: a 3-hit technique with a power mastery logged
    // "Mastery: Power boost 10%" three times because the per-effect loop
    // re-ran the mastery loop on every effect. After a24b0b9 the per-effect
    // loop is gone and the log appears exactly once, regardless of how many
    // effects the technique has.
    const player = makeEntity();
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const technique: Technique = {
      ...makeHitNTimes(3),
      mastery: [{ kind: 'power', percentage: 10 }],
    };

    executeTechnique(technique, player, enemy, makeRoundState(), combatState, 'combat.round.1.player');

    expect(countLogEntries(combatState, 'Mastery: Power boost {percentage}')).toBe(1);
    // Crit mastery lines must not appear because we only used a power mastery.
    expect(countLogEntries(combatState, 'Mastery: Crit chance boost {percentage}')).toBe(0);
    expect(countLogEntries(combatState, 'Mastery: Crit damage boost {percentage}')).toBe(0);
  });

  it('Crit multiplier mastery boost reaches every effect on a multi-damage technique (d08924f)', () => {
    // Follow-up regression: the per-effect variables scope is built fresh
    // from getVariablesFromEntity + originalVariables, neither of which
    // carries the pre-effects master's critmultiplier write. Without d08924f
    // the boost never reaches dealDamage and critmultiplier stays at the
    // entity's base value (100 here = 1x crit).
    //
    // With a 200% critmult mastery (effective 300 = 3x), each hit should
    // deal 300; without the fix each hit would deal 100 (1x base). Three
    // hits, total 900 vs 300, distinguishes the two cases.
    const player = makeEntity({ critchance: 100, critmultiplier: 100 });
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const technique: Technique = {
      ...makeHitNTimes(3),
      mastery: [{ kind: 'critmultiplier', percentage: 200 }],
    };

    executeTechnique(technique, player, enemy, makeRoundState(), combatState, 'combat.round.1.player');

    // 100 base power * 3x crit multiplier = 300 per hit, three hits = 900.
    expect(enemy.stats.hp).toBe(enemy.stats.maxhp - 900);
    expect(countLogEntries(combatState, 'Mastery: Crit damage boost {percentage}')).toBe(1);
  });

  it('Crit chance + crit multiplier masteries compose on every effect (d08924f)', () => {
    // Both kinds simultaneously. critchance defaults to 0 (mastery pushes it
    // to 100, guaranteeing a crit with the forced random), critmultiplier
    // defaults to 100 (mastery pushes it to 300 = 3x). Effective per hit =
    // 100 * 3 = 300; total = 900.
    //
    // Without d08924f neither boost reaches the per-effect scope so each hit
    // deals 100 (no crit because critchance stays 0; multiplier 1x).
    const player = makeEntity({ critmultiplier: 100 });
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const technique: Technique = {
      ...makeHitNTimes(3),
      mastery: [
        { kind: 'critchance', percentage: 100 },
        { kind: 'critmultiplier', percentage: 200 },
      ],
    };

    executeTechnique(technique, player, enemy, makeRoundState(), combatState, 'combat.round.1.player');

    expect(enemy.stats.hp).toBe(enemy.stats.maxhp - 900);
    expect(countLogEntries(combatState, 'Mastery: Crit chance boost {percentage}')).toBe(1);
    expect(countLogEntries(combatState, 'Mastery: Crit damage boost {percentage}')).toBe(1);
  });

  it('Single-effect technique is unaffected by the mastery-once-per-technique change', () => {
    // Regression guard: the simplest possible technique, power 100 with one
    // damage effect and a 10% power mastery, must hit for exactly 110. If
    // this drifts in either direction the masteryMult / totalCrit*Boost
    // carry-over has broken the single-hit path.
    const player = makeEntity();
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const technique: Technique = {
      ...makeHitNTimes(1),
      mastery: [{ kind: 'power', percentage: 10 }],
    };

    executeTechnique(technique, player, enemy, makeRoundState(), combatState, 'combat.round.1.player');

    expect(enemy.stats.hp).toBe(enemy.stats.maxhp - 110);
    expect(countLogEntries(combatState, 'Mastery: Power boost {percentage}')).toBe(1);
  });

  it('Mastery with a false condition is not applied to any effect', () => {
    // The mastery loop's condition check runs in the pre-effects block, so
    // a false condition means the boost is never added and no effect should
    // ever see it. Pinning this down defends the `if (!evaluateCondition)
    // continue;` branch against future refactors that move mastery
    // evaluation out of the pre-effects block.
    const player = makeEntity({ critchance: 100, critmultiplier: 100 });
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const technique: Technique = {
      ...makeHitNTimes(3),
      mastery: [
        {
          kind: 'critmultiplier',
          percentage: 200,
          // HP must be exactly 0%, but the entity is at 100% HP, so this
          // condition is false and the mastery is skipped entirely.
          condition: { kind: 'hp', percentage: 0, mode: 'equal' },
        },
      ],
    };

    executeTechnique(technique, player, enemy, makeRoundState(), combatState, 'combat.round.1.player');

    // critmultiplier never boosted, each hit at base 1x. 100 * 1 * 3 = 300.
    expect(enemy.stats.hp).toBe(enemy.stats.maxhp - 300);
    expect(countLogEntries(combatState, 'Mastery: Crit damage boost {percentage}')).toBe(0);
  });
});
