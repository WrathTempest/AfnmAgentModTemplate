import { describe, expect, test, it } from 'vitest';
import {
  calculateDamage,
  calculateMitigation,
  calculateProtectionMitigation,
  maxDamageMultiplier,
} from './calculateDamage';
import { getScaledStat } from './entityUtils';
import { expectedHpPerFlesh } from '../types/stat';

// For bodyForging/Early:
//   baseStatNumber=10, realmScaling=1, progressMult=0
//   getScaledStat('bodyForging', 'Early', 1000) = 10 * 1000 * (1+0) = 10000
const HP_REF = 10000; // hpReference for bodyForging/Early
const REALM = 'bodyForging' as const;
const PROGRESS = 'Early' as const;

describe('calculateMitigation', () => {
  test('zero defense returns full damage (mitigation = 1)', () => {
    const result = calculateMitigation(0, REALM, PROGRESS);
    expect(result).toBeCloseTo(1.0);
  });

  test('positive defense reduces damage below 1', () => {
    const result = calculateMitigation(1000, REALM, PROGRESS);
    expect(result).toBeLessThan(1.0);
    expect(result).toBeGreaterThan(0.1);
  });

  test('very large defense is clamped to maxReduction', () => {
    // maxDefenseReduction was lowered to 0.3 (70% DR cap) in commit 7091dc766.
    const result = calculateMitigation(1_000_000, REALM, PROGRESS);
    expect(result).toBeCloseTo(0.3, 5);
  });

  test('negative defense amplifies damage above 1', () => {
    const result = calculateMitigation(-1000, REALM, PROGRESS);
    expect(result).toBeGreaterThan(1.0);
    expect(result).toBeLessThan(maxDamageMultiplier);
  });

  test('maxDamageMultiplier is the value reached at defense = -(6 * hpReference)', () => {
    // The formula: 1 + (maxDamageMultiplier - 1) * log2(-defense / scale + 1)
    // equals maxDamageMultiplier when -defense/scale = 1, i.e. defense = -(6 * hpReference)
    const scale = 6 * HP_REF;
    const result = calculateMitigation(-scale, REALM, PROGRESS);
    expect(result).toBeCloseTo(maxDamageMultiplier, 10);
  });

  test('defense factor scales the effective defense', () => {
    // calculateDamage applies defenderDefenseFactor before passing to calculateMitigation
    const base = calculateMitigation(2000, REALM, PROGRESS);
    const doubled = calculateMitigation(4000, REALM, PROGRESS);
    // With doubled defense value, mitigation should be lower (more reduction)
    expect(doubled).toBeLessThan(base);
  });
});

describe('calculateProtectionMitigation', () => {
  test('zero protection returns 1.0 (no mitigation)', () => {
    expect(calculateProtectionMitigation(0)).toBeCloseTo(1.0);
  });

  test('negative protection returns 1.0 (no mitigation)', () => {
    expect(calculateProtectionMitigation(-100)).toBeCloseTo(1.0);
  });

  test('protection=100 reduces damage by ~28%', () => {
    // calculateProtectionDR(100) = 2.847 * sqrt(100) ≈ 28.47
    // Coefficient lowered from 4.025 so the 90% cap is reached at 999 (not 500).
    const result = calculateProtectionMitigation(100);
    expect(result).toBeCloseTo(1 - 28.47 / 100, 3);
  });

  test('protection=500 reduces damage by ~64%', () => {
    // 2.847 * sqrt(500) ≈ 63.66, below the 90% cap (cap is now at 999).
    const drPercent = 2.847 * Math.sqrt(500);
    const result = calculateProtectionMitigation(500);
    expect(result).toBeCloseTo(1 - drPercent / 100, 3);
  });

  test('high protection is capped at 90% DR (multiplier = 0.1)', () => {
    // Above the cap (e.g., protection=1000), DR is capped at 90%
    const result = calculateProtectionMitigation(1000);
    expect(result).toBeCloseTo(0.1, 3);
  });

  test('protection increases monotonically reduce multiplier', () => {
    const low = calculateProtectionMitigation(50);
    const mid = calculateProtectionMitigation(200);
    const high = calculateProtectionMitigation(800);
    expect(low).toBeGreaterThan(mid);
    expect(mid).toBeGreaterThan(high);
  });
});

describe('calculateDamage', () => {
  const baseArgs = {
    attackPower: 100,
    defenderDefense: 0,
    defenderDr: 0,

    defenderVulnerability: 0,
    realm: REALM,
    realmProgress: PROGRESS,
    defenderProtection: 0,
  };

  test('no defense or modifiers: damage equals attackPower', () => {
    const result = calculateDamage(
      baseArgs.attackPower,
      baseArgs.defenderDefense,
      baseArgs.defenderDr,
      baseArgs.defenderVulnerability,
      baseArgs.realm,
      baseArgs.realmProgress,
      baseArgs.defenderProtection,
    );
    expect(result).toBeCloseTo(100, 5);
  });

  test('DR of 50% halves the damage', () => {
    const result = calculateDamage(100, 0, 0.5, 0, REALM, PROGRESS, 0);
    expect(result).toBeCloseTo(50, 5);
  });

  test('vulnerability of 100 doubles the damage', () => {
    const result = calculateDamage(100, 0, 0, 100, REALM, PROGRESS, 0);
    expect(result).toBeCloseTo(200, 5);
  });

  test('positive defense reduces damage', () => {
    const result = calculateDamage(100, 5000, 0, 0, REALM, PROGRESS, 0);
    expect(result).toBeLessThan(100);
    expect(result).toBeGreaterThan(0);
  });

  test('protection reduces damage', () => {
    const withProtection = calculateDamage(100, 0, 0, 0, REALM, PROGRESS, 100);
    expect(withProtection).toBeLessThan(100);
  });

  test('damage is never negative', () => {
    // Extreme DR to force potential underflow
    const result = calculateDamage(100, 0, 2.0, 0, REALM, PROGRESS, 0);
    expect(result).toBeGreaterThanOrEqual(0);
  });

  test('zero attack power produces zero damage', () => {
    const result = calculateDamage(0, 0, 0, 0, REALM, PROGRESS, 0);
    expect(result).toBe(0);
  });

  test('negative defense increases damage above base', () => {
    const base = calculateDamage(100, 0, 0, 0, REALM, PROGRESS, 0);
    const amplified = calculateDamage(100, -1000, 0, 0, REALM, PROGRESS, 0);
    expect(amplified).toBeGreaterThan(base);
  });

  test('combined DR, vulnerability, and protection stack multiplicatively', () => {
    const defense = 0;
    const dr = 0.2;
    const vulnerability = 50;
    const protection = 100;

    const mitigation = calculateMitigation(defense, REALM, PROGRESS); // 1.0
    const protMitigation = calculateProtectionMitigation(protection);
    const vulnMult = 1 + vulnerability / 100;
    const expected = 100 * mitigation * protMitigation * (1 - dr) * vulnMult;

    const result = calculateDamage(100, defense, dr, vulnerability, REALM, PROGRESS, protection);
    expect(result).toBeCloseTo(expected, 5);
  });
});

/**
 *
 * Values are asserted EXACTLY, not to a tolerance. The mitigation curve runs
 * through Math.log and Math.exp, and those are precisely where the Rust port can
 * diverge from V8; a tolerance would hide it.
 */

/** The reference the curve is expressed against. Baked per entity for the sim. */
const HP_REFERENCE = getScaledStat('mundane', 'Early', expectedHpPerFlesh);

describe('calculateProtectionMitigation', () => {
  it('is 1 at or below zero protection (cases 5, 6)', () => {
    expect(calculateProtectionMitigation(0)).toBe(1);
    expect(calculateProtectionMitigation(-5)).toBe(1);
  });

  it('scales with the square root, floored at 10% of damage (cases 7, 8)', () => {
    expect(calculateProtectionMitigation(100)).toBe(1 - (2.847 * 10) / 100);
    // 90% is the cap, so the multiplier bottoms out at 0.1.
    expect(calculateProtectionMitigation(9999)).toBeCloseTo(0.1, 12);
  });
});

describe('calculateMitigation', () => {
  it('is 1 at zero defense (case 9)', () => {
    expect(calculateMitigation(0, 'mundane', 'Early')).toBe(1);
  });

  it('decays exponentially with defense, bottoming at 0.3 (cases 10, 11)', () => {
    const some = calculateMitigation(1000, 'mundane', 'Early');
    expect(some).toBeLessThan(1);
    expect(some).toBeGreaterThan(0.3);
    // maxDefenseReduction is the floor, so huge defense stops helping.
    expect(calculateMitigation(1e9, 'mundane', 'Early')).toBe(0.3);
  });

  it('AMPLIFIES on negative defense, through a log curve (case 12)', () => {
    const amplified = calculateMitigation(-1000, 'mundane', 'Early');
    expect(amplified).toBeGreaterThan(1);
    // The exact double, so a log divergence in the port is visible.
    expect(amplified).toBe(1 + 3 * (Math.log(1000 / (6 * HP_REFERENCE) + 1) / Math.log(2)));
  });
});

describe('calculateDamage', () => {
  it('multiplies every mitigation together (case 13)', () => {
    const damage = calculateDamage(1000, 0, 0, 0, 'mundane', 'Early', 0);
    expect(damage).toBe(1000);
  });

  it('applies dr as a RAW fraction, not a percentage (case 14)', () => {
    // (1 - dr), so 0.25 means a quarter off. Passing 25 here would zero it out.
    expect(calculateDamage(1000, 0, 0.25, 0, 'mundane', 'Early', 0)).toBe(750);
  });

  it('applies vulnerability as a PERCENTAGE (case 15)', () => {
    expect(calculateDamage(1000, 0, 0, 50, 'mundane', 'Early', 0)).toBe(1500);
  });

  it('never goes below zero (case 17)', () => {
    expect(calculateDamage(1000, 0, 5, 0, 'mundane', 'Early', 0)).toBe(0);
  });
});
