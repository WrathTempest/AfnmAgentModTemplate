/**
 * Tests for getLifeformTechniques (src/util/getLifeformTechniques.ts)
 *
 * The function collects all techniques from:
 *   1. All lifeforms in the evolution path (via lifeformMap)
 *   2. All thresholds of equipped essences (via essences array)
 *
 * Techniques are deduplicated by name across both sources.
 */

import { describe, expect, it, vi } from 'vitest';
import { getLifeformTechniques } from './getLifeformTechniques';
import type { Technique } from '../types/technique';

// ---------------------------------------------------------------------------
// Mocks — inline values (vi.mock is hoisted, cannot reference outer variables)
// ---------------------------------------------------------------------------

const makeTechnique = (name: string): Technique => ({
  name,
  icon: '',
  type: 'none',
  effects: [],
});

vi.mock('../data/life/forms/forms', () => ({
  lifeformMap: {
    formA: {
      techniques: [
        { name: 'Strike', icon: '', type: 'none', effects: [] },
        { name: 'Dodge', icon: '', type: 'none', effects: [] },
      ],
      buffs: [],
      realm: 'mundane',
      realmProgress: 'Early',
      role: 'Fighter',
    },
    formB: {
      techniques: [
        { name: 'Slash', icon: '', type: 'none', effects: [] },
        { name: 'Dodge', icon: '', type: 'none', effects: [] }, // Dodge is duplicate
      ],
      buffs: [],
      realm: 'mundane',
      realmProgress: 'Early',
      role: 'Warrior',
    },
    formC: {
      techniques: [], // Form with no techniques
      buffs: [],
      realm: 'mundane',
      realmProgress: 'Early',
      role: 'Monk',
    },
  },
}));

vi.mock('../data/life/essence/essences', () => ({
  essences: [
    {
      name: 'FireEssence',
      kind: 'life_essence',
      thresholds: [
        {
          level: 1,
          buffs: [],
          techniques: [{ name: 'Fireball', icon: '', type: 'none', effects: [] }],
        },
        {
          level: 2,
          buffs: [],
          techniques: [
            { name: 'Flame Burst', icon: '', type: 'none', effects: [] },
            { name: 'Strike', icon: '', type: 'none', effects: [] }, // Strike is duplicate
          ],
        },
      ],
      description: '',
      icon: '',
      stacks: 1,
      rarity: 'common',
      realm: 'mundane',
    },
    {
      name: 'WaterEssence',
      kind: 'life_essence',
      thresholds: [
        {
          level: 1,
          buffs: [],
          techniques: [{ name: 'Flood', icon: '', type: 'none', effects: [] }],
        },
      ],
      description: '',
      icon: '',
      stacks: 1,
      rarity: 'common',
      realm: 'mundane',
    },
    {
      name: 'NoThresholdEssence',
      kind: 'life_essence',
      // thresholds is undefined — edge case
      description: '',
      icon: '',
      stacks: 1,
      rarity: 'common',
      realm: 'mundane',
    },
  ],
}));

// ---------------------------------------------------------------------------
// Basic evolution path lookup
// ---------------------------------------------------------------------------

describe('getLifeformTechniques — evolution path', () => {
  it('returns empty array for empty evolution path and no essences', () => {
    const result = getLifeformTechniques([], {});
    expect(result).toEqual([]);
  });

  it('returns techniques from a single form in the path', () => {
    const result = getLifeformTechniques(['formA'], {});
    expect(result.map((t) => t.name)).toEqual(['Strike', 'Dodge']);
  });

  it('returns techniques from both forms without duplicates', () => {
    const result = getLifeformTechniques(['formA', 'formB'], {});
    const names = result.map((t) => t.name);
    expect(names).toContain('Strike');
    expect(names).toContain('Dodge');
    expect(names).toContain('Slash');
    // Dodge appears in both formA and formB — should appear only once
    expect(names.filter((n) => n === 'Dodge')).toHaveLength(1);
  });

  it('preserves technique order: formA techniques before formB techniques', () => {
    const result = getLifeformTechniques(['formA', 'formB'], {});
    const names = result.map((t) => t.name);
    expect(names.indexOf('Strike')).toBeLessThan(names.indexOf('Slash'));
  });

  it('handles a form with no techniques', () => {
    const result = getLifeformTechniques(['formC'], {});
    expect(result).toEqual([]);
  });

  it('handles a form with no techniques in a multi-form path', () => {
    const result = getLifeformTechniques(['formC', 'formA'], {});
    const names = result.map((t) => t.name);
    expect(names).toEqual(['Strike', 'Dodge']);
  });

  it('ignores unknown form names silently', () => {
    const result = getLifeformTechniques(['unknownForm'], {});
    expect(result).toEqual([]);
  });

  it('returns only KnownTechnique objects (name only, no mastery)', () => {
    const result = getLifeformTechniques(['formA'], {});
    result.forEach((t) => {
      expect(t).toHaveProperty('name');
      expect(t).not.toHaveProperty('mastery');
    });
  });
});

// ---------------------------------------------------------------------------
// Essence technique lookup
// ---------------------------------------------------------------------------

describe('getLifeformTechniques — essences', () => {
  it('returns techniques from an equipped essence', () => {
    const result = getLifeformTechniques([], { FireEssence: 3 });
    const names = result.map((t) => t.name);
    expect(names).toContain('Fireball');
    expect(names).toContain('Flame Burst');
  });

  it('collects techniques from all thresholds of an essence', () => {
    const result = getLifeformTechniques([], { FireEssence: 3 });
    const names = result.map((t) => t.name);
    expect(names).toContain('Fireball'); // threshold 1
    expect(names).toContain('Flame Burst'); // threshold 2
  });

  it('deduplicates techniques across essence thresholds', () => {
    // FireEssence threshold 2 contains 'Strike' — but it also appears in formA
    const result = getLifeformTechniques(['formA'], { FireEssence: 3 });
    const names = result.map((t) => t.name);
    expect(names.filter((n) => n === 'Strike')).toHaveLength(1);
  });

  it('collects techniques from multiple essences', () => {
    const result = getLifeformTechniques([], { FireEssence: 3, WaterEssence: 3 });
    const names = result.map((t) => t.name);
    expect(names).toContain('Fireball');
    expect(names).toContain('Flood');
  });

  it('handles an unknown essence name silently', () => {
    const result = getLifeformTechniques([], { NonExistentEssence: 3 });
    expect(result).toEqual([]);
  });

  it('handles an essence with no thresholds defined', () => {
    const result = getLifeformTechniques([], { NoThresholdEssence: 3 });
    expect(result).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Combined evolution path + essences
// ---------------------------------------------------------------------------

describe('getLifeformTechniques — combined path and essences', () => {
  it('combines techniques from evolution path and essences without duplicates', () => {
    const result = getLifeformTechniques(['formA'], { FireEssence: 3 });
    const names = result.map((t) => t.name);
    // formA: Strike, Dodge; FireEssence: Fireball, Flame Burst, (Strike - dup)
    expect(names).toContain('Strike');
    expect(names).toContain('Dodge');
    expect(names).toContain('Fireball');
    expect(names).toContain('Flame Burst');
    // Strike deduplicated across formA and FireEssence
    expect(names.filter((n) => n === 'Strike')).toHaveLength(1);
  });

  it('evolution path techniques appear before essence techniques', () => {
    const result = getLifeformTechniques(['formA'], { FireEssence: 3 });
    const names = result.map((t) => t.name);
    expect(names.indexOf('Strike')).toBeLessThan(names.indexOf('Fireball'));
  });

  it('handles full multi-form, multi-essence scenario', () => {
    const result = getLifeformTechniques(['formA', 'formB'], { FireEssence: 3, WaterEssence: 3 });
    const names = result.map((t) => t.name);
    // All unique techniques present
    expect(new Set(names).size).toBe(names.length); // no duplicates
    expect(names).toContain('Strike');
    expect(names).toContain('Dodge');
    expect(names).toContain('Slash');
    expect(names).toContain('Fireball');
    expect(names).toContain('Flame Burst');
    expect(names).toContain('Flood');
  });
});
