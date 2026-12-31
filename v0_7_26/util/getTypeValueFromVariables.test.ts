import { describe, it, expect } from 'vitest';
import { getTypeValueFromVariables } from './getTypeValueFromVariables';
import type { TechniqueElement } from '../types/element';

describe('getTypeValueFromVariables', () => {
  // Build variables with known per-element affinities and boosts
  const variables: Record<string, number> = {
    fistAffinity: 60,
    fistBoost: 20,
    blossomAffinity: 40,
    blossomBoost: 10,
    weaponAffinity: 80,
    weaponBoost: 30,
    cloudAffinity: 50,
    cloudBoost: 15,
    bloodAffinity: 70,
    bloodBoost: 25,
    celestialAffinity: 90,
    celestialBoost: 35,
    noneBoost: 25,
    noneAffinity: 100,
  };

  // ── Single 'none' type special-case ─────────────────────────────────────
  describe('single none type', () => {
    it('Boost returns noneBoost / 100 when only type is none', () => {
      expect(getTypeValueFromVariables(variables, 'Boost', ['none'])).toBeCloseTo(0.25);
    });

    it('Affinity returns noneAffinity / 100 when only type is none', () => {
      expect(getTypeValueFromVariables(variables, 'Affinity', ['none'])).toBeCloseTo(1.0);
    });

    it('single none Affinity returns 0 when noneAffinity is 0', () => {
      expect(getTypeValueFromVariables({ noneAffinity: 0 }, 'Affinity', ['none'])).toBeCloseTo(0);
    });
  });

  describe('empty types', () => {
    it('returns 0 when types array is empty', () => {
      expect(getTypeValueFromVariables(variables, 'Affinity', [])).toBe(0);
    });

    it('returns 0 when only none is present', () => {
      expect(getTypeValueFromVariables(variables, 'Affinity', ['none'])).not.toBe(0);
      expect(getTypeValueFromVariables({ noneAffinity: 0 }, 'Affinity', ['none'])).toBe(0);
    });
  });

  // ── Single concrete type ─────────────────────────────────────────────────
  describe('single concrete type', () => {
    it('Affinity returns value / 100 for a single type', () => {
      expect(getTypeValueFromVariables(variables, 'Affinity', ['fist'])).toBeCloseTo(0.6);
    });

    it('Boost returns value / 100 for a single type', () => {
      expect(getTypeValueFromVariables(variables, 'Boost', ['weapon'])).toBeCloseTo(0.3);
    });

    it('missing variable defaults to 0', () => {
      expect(getTypeValueFromVariables({}, 'Affinity', ['fist'])).toBe(0);
    });
  });

  describe('multiple concrete types without none', () => {
    it('Affinity returns max across types', () => {
      // fist=60, weapon=80 → max = 0.8
      expect(getTypeValueFromVariables(variables, 'Affinity', ['fist', 'weapon'])).toBeCloseTo(0.8);
    });

    it('Boost returns sum across types', () => {
      // fist=20, weapon=30 → sum = 0.5
      expect(getTypeValueFromVariables(variables, 'Boost', ['fist', 'weapon'])).toBeCloseTo(0.5);
    });

    it('duplicate types are deduplicated before summing Boost', () => {
      // fist=20; two fists → still 0.2
      expect(getTypeValueFromVariables(variables, 'Boost', ['fist', 'fist'])).toBeCloseTo(0.2);
    });

    it('duplicate types are deduplicated before computing Affinity max', () => {
      expect(getTypeValueFromVariables(variables, 'Affinity', ['weapon', 'weapon'])).toBeCloseTo(
        0.8,
      );
    });
  });

  // ── 'none' mixed with concrete types ─────────────────────────────────────
  describe('types array contains none and concrete types', () => {
    it('Affinity returns average of concrete type values (none is excluded from allTypes)', () => {
      // allTypes = [fist, weapon] (none removed), average of [0.6, 0.8] = 0.7
      const result = getTypeValueFromVariables(variables, 'Affinity', ['fist', 'weapon', 'none']);
      expect(result).toBeCloseTo(0.7);
    });

    it('Boost returns 0 when none is in types (none does not accept boost)', () => {
      const result = getTypeValueFromVariables(variables, 'Boost', ['fist', 'none']);
      expect(result).toBe(0);
    });
  });

  describe('all six non-none elements', () => {
    const allElements: TechniqueElement[] = [
      'blood',
      'blossom',
      'celestial',
      'cloud',
      'fist',
      'weapon',
    ];

    it('Affinity returns max across all elements', () => {
      // celestial=90 is the highest in variables → 0.9
      const result = getTypeValueFromVariables(variables, 'Affinity', allElements);
      expect(result).toBeCloseTo(0.9);
    });

    it('Boost sums all elements', () => {
      // fist=20, blossom=10, weapon=30, cloud=15, blood=25, celestial=35 → sum=135 → 1.35
      const result = getTypeValueFromVariables(variables, 'Boost', allElements);
      expect(result).toBeCloseTo(1.35);
    });
  });
});
