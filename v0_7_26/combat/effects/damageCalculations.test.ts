/**
 * Barrier absorption and the defence chain, the two pure stages dealDamage runs
 * incoming damage through.
 *
 * floors or ceils, the case is chosen so moving the rounding changes the answer.
 */
import { describe, expect, it } from 'vitest';
import { applyBarrierDamage, applyDamageReductionDetailed } from './damageCalculations';
import { calculateBarrierEfficiency } from '../utils';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const target = (): CombatEntity => ({
  entityType: 'Enemy',
  image: 'img',
  realm: 'mundane',
  realmProgress: 'Early',
  stats: zeroStats(),
  stance: { name: '', techniques: [] },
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
});

describe('calculateBarrierEfficiency', () => {
  it('is 1 at zero, 0 at -100, and rises above zero (cases 1, 2, 3)', () => {
    expect(calculateBarrierEfficiency(0)).toBe(1);
    expect(calculateBarrierEfficiency(-100)).toBe(0);
    expect(calculateBarrierEfficiency(-50)).toBe(0.5);
  });
});

describe('applyBarrierDamage', () => {
  it('passes damage straight through with no barrier (case 4)', () => {
    const r = applyBarrierDamage(100, 0, 0, 0, 0);
    expect(r.damageAfterBarrier).toBe(100);
    expect(r.barrierAbsorption).toBe(0);
  });

  it('absorbs up to the barrier, at cost (cases 5, 6)', () => {
    const r = applyBarrierDamage(100, 1000, 0, 0, 0);
    expect(r.damageAfterBarrier).toBe(0);
    expect(r.barrierAbsorption).toBe(100);
    expect(r.barrierCost).toBe(100);
  });

  it('absorbs only what the barrier can cover (case 7)', () => {
    const r = applyBarrierDamage(100, 40, 0, 0, 0);
    expect(r.barrierAbsorption).toBe(40);
    expect(r.damageAfterBarrier).toBe(60);
  });

  it('lets bleed BYPASS the barrier, rounded up (cases 8, 9)', () => {
    // 25% of 101 is 25.25, rounded up to 26.
    const r = applyBarrierDamage(101, 10000, 25, 0, 0);
    expect(r.bleedDamage).toBe(26);
    expect(r.damageAfterBarrier).toBe(26);
  });

  it('clamps bleed to 0..100 (cases 10, 11)', () => {
    expect(applyBarrierDamage(100, 10000, -50, 0, 0).bleedDamage).toBe(0);
    expect(applyBarrierDamage(100, 10000, 500, 0, 0).bleedDamage).toBe(100);
  });

  it('stretches the barrier with mitigation, CEILING the cost (cases 12, 13)', () => {
    // Efficiency 2 at -? no: mitigation 0 gives 1. Use -50 for efficiency 0.5, so
    // 40 barrier covers only 20 damage and costs the full 40.
    const r = applyBarrierDamage(100, 40, 0, -50, 0);
    expect(r.barrierAbsorption).toBe(20);
    expect(r.barrierCost).toBe(40);
  });

  it('absorbs nothing at zero efficiency (case 14)', () => {
    const r = applyBarrierDamage(100, 1000, 0, -100, 0);
    expect(r.barrierAbsorption).toBe(0);
    expect(r.damageAfterBarrier).toBe(100);
  });

  it('reduces barrier cost without passing the resisted damage to health', () => {
    const r = applyBarrierDamage(100, 1000, 0, 0, 25);
    expect(r.barrierAbsorption).toBe(100);
    expect(r.barrierCost).toBe(75);
    expect(r.damageAfterBarrier).toBe(0);
  });

  it('uses resistance to cover more incoming damage when the barrier breaks', () => {
    const r = applyBarrierDamage(100, 30, 0, 0, 25);
    expect(r.barrierAbsorption).toBe(40);
    expect(r.barrierCost).toBe(30);
    expect(r.damageAfterBarrier).toBe(60);
  });

  it('combines resistance with barrier efficiency and rounds the barrier cost up', () => {
    const r = applyBarrierDamage(101, 1000, 0, -50, 25);
    expect(r.barrierAbsorption).toBe(101);
    expect(r.barrierCost).toBe(152);
    expect(r.damageAfterBarrier).toBe(0);
  });

  it('does not resist damage that bypasses barrier through bleed', () => {
    const r = applyBarrierDamage(100, 1000, 25, 0, 20);
    expect(r.barrierAbsorption).toBe(75);
    expect(r.barrierCost).toBe(60);
    expect(r.damageAfterBarrier).toBe(25);
  });

  it('clamps resistance to 0..100 and requires a barrier for immunity', () => {
    expect(applyBarrierDamage(100, 1000, 0, 0, -25).barrierCost).toBe(100);
    const immune = applyBarrierDamage(100, 1, 0, 0, 120);
    expect(immune.barrierAbsorption).toBe(100);
    expect(immune.barrierCost).toBe(0);
    expect(immune.damageAfterBarrier).toBe(0);
    expect(applyBarrierDamage(100, 0, 0, 0, 100).damageAfterBarrier).toBe(100);
  });
});

describe('applyDamageReductionDetailed', () => {
  const noVars = {} as Record<string, number>;

  it('is zero for non-positive damage and for disruption (cases 15, 16)', () => {
    expect(applyDamageReductionDetailed(0, undefined, target(), noVars).finalDamage).toBe(0);
    expect(applyDamageReductionDetailed(100, 'disruption', target(), noVars).finalDamage).toBe(0);
  });

  it('passes TRUE damage through untouched, skipping every stage (case 17)', () => {
    const r = applyDamageReductionDetailed(100, 'true', target(), { defense: 9999, dr: 90 });
    expect(r.finalDamage).toBe(100);
    expect(r.stages.length).toBe(0);
  });

  it('applies dr as a percentage here, unlike calculateDamage (case 18)', () => {
    // dr arrives as 0..100 and is divided by 100, then capped at 1.
    expect(applyDamageReductionDetailed(100, undefined, target(), { dr: 25 }).finalDamage).toBe(75);
    expect(applyDamageReductionDetailed(101, undefined, target(), { dr: 500 }).finalDamage).toBe(0);
  });

  it('CORRUPT damage ignores defense and protection but keeps dr (cases 19, 20)', () => {
    const vars = { defense: 5000, protection: 500, dr: 20 };
    expect(applyDamageReductionDetailed(100, 'corrupt', target(), vars).finalDamage).toBe(80);
    // The same numbers as normal damage are far lower, since defense now counts.
    const normal = applyDamageReductionDetailed(100, undefined, target(), vars).finalDamage;
    expect(normal).toBeLessThan(80);
  });

  it('multiplies the chain in order and rounds up once at the end (case 21)', () => {
    // 101 * 0.5 (dr) * 1.5 (vuln) = 75.75.
    const r = applyDamageReductionDetailed(101, undefined, target(), { dr: 50, vulnerability: 50 });
    expect(r.finalDamage).toBe(76);
  });

  it('records a stage only for the reductions that applied (cases 22, 23)', () => {
    const none = applyDamageReductionDetailed(100, undefined, target(), {});
    // Defense always records, even at zero; the rest are conditional.
    expect(none.stages.map((s) => s.type)).toEqual(['defense']);
    const all = applyDamageReductionDetailed(100, undefined, target(), {
      dr: 10,
      protection: 100,
      vulnerability: 10,
    });
    expect(all.stages.map((s) => s.type)).toEqual(['defense', 'dr', 'protection', 'vulnerability']);
  });
});
