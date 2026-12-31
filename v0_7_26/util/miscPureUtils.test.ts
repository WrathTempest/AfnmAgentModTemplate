import { describe, it, expect } from 'vitest';
import { computeIncrementalThresholds } from './buffEffectRenderers';
import { getNextRotationPosition } from './getNextRotationPosition';
import { createEnchantmentMap } from './createEnchantmentMap';
import { scaleEnemy } from './scaleEnemy';
import { StoredStance } from '../types/entity';
import type { Enchantment } from '../types/item';
import type { EnemyEntity } from '../types/entity';
import type { Technique } from '../types/technique';

// ─── computeIncrementalThresholds ────────────────────────────────────────────

describe('computeIncrementalThresholds', () => {
  it('returns empty array when count is 0', () => {
    expect(computeIncrementalThresholds(3, 3, 0)).toEqual([]);
  });

  it('returns single threshold equal to base when count is 1', () => {
    expect(computeIncrementalThresholds(5, 2, 1)).toEqual([5]);
  });

  it('computes correct thresholds: base=3, increment=3, count=4', () => {
    // intervals: 3, 6, 9, 12 → cumulative: 3, 9, 18, 30
    expect(computeIncrementalThresholds(3, 3, 4)).toEqual([3, 9, 18, 30]);
  });

  it('computes correctly with increment=0 (constant interval)', () => {
    // All intervals equal to base=5
    expect(computeIncrementalThresholds(5, 0, 3)).toEqual([5, 10, 15]);
  });

  it('computes correctly with increment=1', () => {
    // intervals: 2, 3, 4 → cumulative: 2, 5, 9
    expect(computeIncrementalThresholds(2, 1, 3)).toEqual([2, 5, 9]);
  });

  it('returns correct count of thresholds', () => {
    const result = computeIncrementalThresholds(10, 5, 6);
    expect(result).toHaveLength(6);
  });

  it('first threshold always equals base', () => {
    expect(computeIncrementalThresholds(7, 100, 3)[0]).toBe(7);
  });

  it('each subsequent threshold increases by the growing interval', () => {
    const result = computeIncrementalThresholds(4, 2, 5);
    // intervals: 4, 6, 8, 10, 12 → cumulative: 4, 10, 18, 28, 40
    expect(result).toEqual([4, 10, 18, 28, 40]);
  });
});

// ─── getNextRotationPosition ──────────────────────────────────────────────────

describe('getNextRotationPosition', () => {
  it('returns 0 when there are no stances', () => {
    expect(getNextRotationPosition([])).toBe(0);
  });

  it('returns 0 when no stance has a rotation rule', () => {
    const stances: StoredStance[] = [
      { name: 'A', techniques: ['fireball'] },
      { name: 'B', techniques: ['slash'], stanceRule: { kind: 'opener', position: 0 } },
    ];
    expect(getNextRotationPosition(stances)).toBe(0);
  });

  it('returns 1 when position 0 is already used', () => {
    const stances: StoredStance[] = [
      { name: 'A', techniques: [], stanceRule: { kind: 'rotation', position: 0 } },
    ];
    expect(getNextRotationPosition(stances)).toBe(1);
  });

  it('returns 0 when only non-zero positions are used (gap at 0)', () => {
    const stances: StoredStance[] = [
      { name: 'A', techniques: [], stanceRule: { kind: 'rotation', position: 1 } },
      { name: 'B', techniques: [], stanceRule: { kind: 'rotation', position: 2 } },
    ];
    expect(getNextRotationPosition(stances)).toBe(0);
  });

  it('returns the first gap in consecutive positions', () => {
    const stances: StoredStance[] = [
      { name: 'A', techniques: [], stanceRule: { kind: 'rotation', position: 0 } },
      { name: 'B', techniques: [], stanceRule: { kind: 'rotation', position: 2 } },
    ];
    // 0 and 2 are used; gap at 1
    expect(getNextRotationPosition(stances)).toBe(1);
  });

  it('returns next consecutive position when 0,1,2 are all used', () => {
    const stances: StoredStance[] = [
      { name: 'A', techniques: [], stanceRule: { kind: 'rotation', position: 0 } },
      { name: 'B', techniques: [], stanceRule: { kind: 'rotation', position: 1 } },
      { name: 'C', techniques: [], stanceRule: { kind: 'rotation', position: 2 } },
    ];
    expect(getNextRotationPosition(stances)).toBe(3);
  });

  it('ignores stances with no stanceRule', () => {
    const stances: StoredStance[] = [
      { name: 'A', techniques: [] },
      { name: 'B', techniques: [], stanceRule: { kind: 'rotation', position: 0 } },
    ];
    expect(getNextRotationPosition(stances)).toBe(1);
  });

  it('ignores conditional rules (non-rotation)', () => {
    const stances: StoredStance[] = [
      {
        name: 'A',
        techniques: [],
        stanceRule: {
          kind: 'conditional',
          condition: 'hp',
          check: '<',
          value: 50,
        },
      },
      { name: 'B', techniques: [], stanceRule: { kind: 'rotation', position: 0 } },
    ];
    expect(getNextRotationPosition(stances)).toBe(1);
  });
});

// ─── createEnchantmentMap ─────────────────────────────────────────────────────

interface TestEnchantment extends Enchantment {
  speed: number;
}

const makeEnch = (
  realm: Enchantment['realm'],
  rarity: Enchantment['rarity'],
  speed: number,
): TestEnchantment => ({
  kind: 'mount',
  realm,
  rarity,
  itemKind: 'mount',
  name: `${realm}-${rarity}`,
  speed,
});

describe('createEnchantmentMap', () => {
  it('creates a map with correct realm and rarity keys', () => {
    const ench = makeEnch('bodyForging', 'qitouched', 10);
    const map = createEnchantmentMap([ench]);
    expect(map.bodyForging.qitouched).toBe(ench);
  });

  it('groups multiple enchantments under correct realm+rarity', () => {
    const e1 = makeEnch('bodyForging', 'qitouched', 5);
    const e2 = makeEnch('bodyForging', 'empowered', 10);
    const e3 = makeEnch('meridianOpening', 'qitouched', 15);
    const map = createEnchantmentMap([e1, e2, e3]);
    expect(map.bodyForging.qitouched).toBe(e1);
    expect(map.bodyForging.empowered).toBe(e2);
    expect(map.meridianOpening.qitouched).toBe(e3);
  });

  it('returns empty object for no enchantments', () => {
    const map = createEnchantmentMap([]);
    expect(Object.keys(map)).toHaveLength(0);
  });

  it('overwrites earlier entry if two enchantments share realm+rarity', () => {
    const e1 = makeEnch('qiCondensation', 'resplendent', 20);
    const e2 = makeEnch('qiCondensation', 'resplendent', 99);
    const map = createEnchantmentMap([e1, e2]);
    expect(map.qiCondensation.resplendent.speed).toBe(99);
  });

  it('preserves all properties of the enchantment object', () => {
    const ench = makeEnch('coreFormation', 'incandescent', 42);
    const map = createEnchantmentMap([ench]);
    expect(map.coreFormation.incandescent.speed).toBe(42);
    expect(map.coreFormation.incandescent.name).toBe('coreFormation-incandescent');
  });
});

// ─── scaleEnemy ───────────────────────────────────────────────────────────────

const makeTechnique = (): Technique =>
  ({
    name: 'Strike',
    icon: 'strike',
    type: 'fist',
    effects: [],
  }) as unknown as Technique;

const makeEnemy = (stanceTechniqueCount: number): EnemyEntity =>
  ({
    name: 'Test Enemy',
    image: 'enemy',
    imageScale: 1,
    realm: 'mundane',
    realmProgress: 'Early',
    difficulty: 'normal' as EnemyEntity['difficulty'],
    battleLength: 'medium' as EnemyEntity['battleLength'],
    stances:
      stanceTechniqueCount > 0
        ? [
            {
              name: 'Stance',
              techniques: Array.from({ length: stanceTechniqueCount }, makeTechnique),
            },
          ]
        : [],
    stanceRotation: [],
    rotationOverrides: [],
    drops: [],
  }) as unknown as EnemyEntity;

describe('scaleEnemy', () => {
  it('updates realm and realmProgress on the enemy', () => {
    const base = makeEnemy(2);
    const scaled = scaleEnemy(base, 'bodyForging', 'Middle');
    expect(scaled.realm).toBe('bodyForging');
    expect(scaled.realmProgress).toBe('Middle');
  });

  it('does not mutate the original enemy', () => {
    const base = makeEnemy(2);
    scaleEnemy(base, 'meridianOpening', 'Late');
    expect(base.realm).toBe('mundane');
    expect(base.realmProgress).toBe('Early');
  });

  it('pads stance techniques up to getTechniqueSlots count', () => {
    // bodyForging → getTechniqueSlots = 3; start with 1 technique
    const base = makeEnemy(1);
    const scaled = scaleEnemy(base, 'bodyForging', 'Early');
    // Should be padded to 3 techniques
    expect(scaled.stances[0].techniques).toHaveLength(3);
  });

  it('does not trim stance techniques if already at or above slot count', () => {
    // mundane → getTechniqueSlots = 2; start with 2 techniques (no change)
    const base = makeEnemy(2);
    const scaled = scaleEnemy(base, 'mundane', 'Early');
    expect(scaled.stances[0].techniques).toHaveLength(2);
  });

  it('repeats the first technique when padding', () => {
    const base = makeEnemy(1);
    const first = base.stances[0].techniques[0];
    const scaled = scaleEnemy(base, 'bodyForging', 'Early');
    // All padded entries should be the same object reference as the first
    expect(scaled.stances[0].techniques[1]).toBe(first);
    expect(scaled.stances[0].techniques[2]).toBe(first);
  });

  it('handles enemy with no stances', () => {
    const base = makeEnemy(0);
    const scaled = scaleEnemy(base, 'qiCondensation', 'Late');
    expect(scaled.stances).toHaveLength(0);
    expect(scaled.realm).toBe('qiCondensation');
  });

  it('does not add extra techniques if already more than slot count', () => {
    // meridianOpening → getTechniqueSlots = 4; start with 5 techniques
    const base: EnemyEntity = {
      ...makeEnemy(0),
      stances: [{ name: 'Big Stance', techniques: Array.from({ length: 5 }, makeTechnique) }],
    };
    const scaled = scaleEnemy(base, 'meridianOpening', 'Early');
    expect(scaled.stances[0].techniques).toHaveLength(5);
  });
});
