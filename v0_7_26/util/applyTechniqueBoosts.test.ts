/**
 * Case numbers match `self_test` in
 * `rust/combat-sim/src/util/apply_technique_boosts.rs` one for one, so a Rust
 * failure names the assertion to read here.
 *
 * The load-bearing parts are the GATE (which source property enables which
 * boost) and the ORDER (droplet, then opener, then finisher, flooring at each),
 * because every restorative effect and dealDamage run through this.
 */
import { describe, expect, it } from 'vitest';
import { applyTechniqueBoosts, type TechniqueBoostSource } from './applyTechniqueBoosts';

const droplet: TechniqueBoostSource = { isDroplet: true };
const opener: TechniqueBoostSource = { isOpener: true };
const finisher: TechniqueBoostSource = { isFinisher: true };

describe('applyTechniqueBoosts', () => {
  it('returns the amount untouched with no source (case 1)', () => {
    const r = applyTechniqueBoosts(100, undefined, { dropletBoost: 50 });
    expect(r.amount).toBe(100);
    expect(r.stages).toHaveLength(0);
  });

  it('returns the amount untouched when the source carries no flag (case 2)', () => {
    const r = applyTechniqueBoosts(100, { isDroplet: false }, { dropletBoost: 50 });
    expect(r.amount).toBe(100);
    expect(r.stages).toHaveLength(0);
  });

  it('applies dropletBoost for an isDroplet source (case 3)', () => {
    const r = applyTechniqueBoosts(100, droplet, { dropletBoost: 50 });
    expect(r.amount).toBe(150);
    expect(r.stages).toEqual([{ kind: 'droplet', before: 100, after: 150, percent: 50 }]);
  });

  it('treats a technique dropletCost as the droplet flag (case 4)', () => {
    const technique: TechniqueBoostSource = { dropletCost: 3, stanceRestriction: undefined };
    expect(applyTechniqueBoosts(100, technique, { dropletBoost: 50 }).amount).toBe(150);
  });

  it('records NO stage when the flag is set but the boost is zero (case 5)', () => {
    const r = applyTechniqueBoosts(100, droplet, { dropletBoost: 0 });
    expect(r.amount).toBe(100);
    expect(r.stages).toHaveLength(0);
  });

  it('records NO stage when the boost is set but the flag is absent (case 6)', () => {
    const r = applyTechniqueBoosts(100, opener, { dropletBoost: 50 });
    expect(r.amount).toBe(100);
    expect(r.stages).toHaveLength(0);
  });

  it('gates opener on stanceRestriction as well as isOpener (cases 7, 8)', () => {
    const restricted: TechniqueBoostSource = { dropletCost: 0, stanceRestriction: 'opener' };
    expect(applyTechniqueBoosts(100, restricted, { openerBoost: 20 }).amount).toBe(120);
    expect(applyTechniqueBoosts(100, opener, { openerBoost: 20 }).amount).toBe(120);
  });

  it('gates finisher on stanceRestriction as well as isFinisher (cases 9, 10)', () => {
    const restricted: TechniqueBoostSource = { dropletCost: 0, stanceRestriction: 'finisher' };
    expect(applyTechniqueBoosts(100, restricted, { finisherBoost: 20 }).amount).toBe(120);
    expect(applyTechniqueBoosts(100, finisher, { finisherBoost: 20 }).amount).toBe(120);
  });

  it('FLOORS at each boost rather than once at the end (case 11)', () => {
    // 101 -> floor(151.5) = 151 -> floor(226.5) = 226. Multiplying by 2.25 in one
    // go gives 227, so this separates per-stage flooring from a single floor.
    const both: TechniqueBoostSource = { isDroplet: true, isOpener: true };
    const r = applyTechniqueBoosts(101, both, { dropletBoost: 50, openerBoost: 50 });
    expect(r.amount).toBe(226);
  });

  it('applies droplet, then opener, then finisher, in that order (case 12)', () => {
    const all: TechniqueBoostSource = { isDroplet: true, isOpener: true, isFinisher: true };
    const r = applyTechniqueBoosts(100, all, {
      dropletBoost: 100,
      openerBoost: 100,
      finisherBoost: 100,
    });
    expect(r.amount).toBe(800);
    expect(r.stages.map((s) => s.kind)).toEqual(['droplet', 'opener', 'finisher']);
    expect(r.stages.map((s) => s.after)).toEqual([200, 400, 800]);
  });

  it('does NOT clamp a negative boost at zero (case 13)', () => {
    // Unlike healingBoost in heal(), which clamps. A -150% droplet boost turns
    // the amount negative here and the caller decides what that means.
    const r = applyTechniqueBoosts(100, droplet, { dropletBoost: -150 });
    expect(r.amount).toBe(-50);
  });
});
