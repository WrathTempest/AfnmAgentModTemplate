import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { EnemyEntity } from '../types';

// ---------------------------------------------------------------------------
// Mocks — vi.mock is hoisted, so use var (no TDZ) for the mutable state
// ---------------------------------------------------------------------------

var rngValue = 2;

vi.mock('mathjs', () => ({
  randomInt: vi.fn(() => rngValue),
}));

import { twisted } from './twisted';
import { fixImagePaths } from './versionMigrator';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const makeEnemy = (overrides: Partial<EnemyEntity> = {}): EnemyEntity =>
  ({
    name: 'TestBeast',
    displayName: undefined,
    image: '',
    imageScale: 1,
    realm: 'mundane',
    realmProgress: 'Early',
    difficulty: 'medium',
    battleLength: 'medium',
    stances: [],
    stanceRotation: [],
    rotationOverrides: [],
    drops: [],
    ...overrides,
  }) as EnemyEntity;

// ---------------------------------------------------------------------------
// twisted()
// ---------------------------------------------------------------------------

describe('twisted', () => {
  beforeEach(() => {
    rngValue = 2;
  });

  it('prefixes name with "Twisted "', () => {
    const result = twisted(makeEnemy({ name: 'Wolf' }));
    expect(result.name).toBe('Twisted Wolf');
  });

  it('does not mutate the original enemy', () => {
    const original = makeEnemy({ name: 'Wolf' });
    twisted(original);
    expect(original.name).toBe('Wolf');
  });

  it('sets displayName via tr when original has no displayName', () => {
    const result = twisted(makeEnemy({ name: 'Wolf' }));
    // tr returns the key string in test environment
    expect(result.displayName).toBeDefined();
    expect(typeof result.displayName).toBe('object');
  });

  it('sets displayName incorporating original displayName when present', () => {
    const original = makeEnemy({ name: 'Wolf', displayName: 'Great Wolf' as any });
    const result = twisted(original);
    expect(result.displayName).toBeDefined();
  });

  it('adds the twistedRemnant to drops', () => {
    const result = twisted(makeEnemy());
    const remnantDrop = result.drops.find((d) => d.item.name === 'Twisted Remnant');
    expect(remnantDrop).toBeDefined();
    expect(remnantDrop?.chance).toBe(1);
    expect(remnantDrop?.amount).toBe(1);
  });

  it('preserves existing drops and appends twisted remnant', () => {
    const existingDrop = {
      item: { name: 'Bone', kind: 'material' } as any,
      chance: 0.5,
      amount: 1,
    };
    const result = twisted(makeEnemy({ drops: [existingDrop] }));
    expect(result.drops).toHaveLength(2);
    expect(result.drops[0].item.name).toBe('Bone');
    expect(result.drops[1].item.name).toBe('Twisted Remnant');
  });

  it('multiplies imageScale by 1.2', () => {
    const result = twisted(makeEnemy({ imageScale: 1 }));
    expect(result.imageScale).toBeCloseTo(1.2);
  });

  it('scales imageScale multiplicatively (non-unit base)', () => {
    const result = twisted(makeEnemy({ imageScale: 2 }));
    expect(result.imageScale).toBeCloseTo(2.4);
  });

  it('adds 0.7 to hp statMultiplier when none was present (defaults to 1)', () => {
    const result = twisted(makeEnemy({ statMultipliers: undefined }));
    expect(result.statMultipliers?.hp).toBeCloseTo(1.7);
  });

  it('adds 0.3 to power statMultiplier when none was present (defaults to 1)', () => {
    const result = twisted(makeEnemy({ statMultipliers: undefined }));
    expect(result.statMultipliers?.power).toBeCloseTo(1.3);
  });

  it('adds 0.7 to existing hp statMultiplier', () => {
    const result = twisted(makeEnemy({ statMultipliers: { hp: 1.5, power: 1 } }));
    expect(result.statMultipliers?.hp).toBeCloseTo(2.2);
  });

  it('adds 0.3 to existing power statMultiplier', () => {
    const result = twisted(makeEnemy({ statMultipliers: { hp: 1, power: 1.2 } }));
    expect(result.statMultipliers?.power).toBeCloseTo(1.5);
  });

  it('creates spawnCondition if missing', () => {
    const result = twisted(makeEnemy({ spawnCondition: undefined }));
    expect(result.spawnCondition).toBeDefined();
    expect(result.spawnCondition?.hpMult).toBe(1);
  });

  it('preserves existing spawnCondition.hpMult', () => {
    const result = twisted(makeEnemy({ spawnCondition: { hpMult: 0.5, buffs: [] } }));
    expect(result.spawnCondition?.hpMult).toBe(0.5);
  });

  it('adds exactly randomInt(1,5) buffs to spawnCondition.buffs (mock returns 2)', () => {
    rngValue = 2;
    const result = twisted(makeEnemy());
    expect(result.spawnCondition?.buffs).toHaveLength(2);
  });

  it('adds 1 buff when randomInt returns 1', () => {
    rngValue = 1;
    const result = twisted(makeEnemy());
    expect(result.spawnCondition?.buffs).toHaveLength(1);
  });

  it('adds 4 buffs when randomInt returns 4', () => {
    rngValue = 4;
    const result = twisted(makeEnemy());
    expect(result.spawnCondition?.buffs).toHaveLength(4);
  });

  it('appends buffs to existing spawnCondition.buffs', () => {
    rngValue = 2;
    const existingBuff = {
      name: 'ExistingBuff',
      icon: '',
      canStack: false,
      beforeTechniqueEffects: [],
      onRoundEffects: [],
      stacks: 1,
    };
    const result = twisted(
      makeEnemy({ spawnCondition: { hpMult: 1, buffs: [existingBuff as any] } }),
    );
    expect(result.spawnCondition?.buffs).toHaveLength(3);
    expect(result.spawnCondition?.buffs[0].name).toBe('ExistingBuff');
  });

  it('all selected buffs have name and stacks properties', () => {
    rngValue = 3;
    const result = twisted(makeEnemy());
    for (const buff of result.spawnCondition?.buffs ?? []) {
      expect(buff.name).toBeDefined();
      expect(buff.stacks).toBeGreaterThan(0);
    }
  });

  it('each selected buff name begins with "Twisted"', () => {
    rngValue = 4;
    const result = twisted(makeEnemy());
    for (const buff of result.spawnCondition?.buffs ?? []) {
      expect(buff.name).toMatch(/^Twisted/);
    }
  });

  describe('with phases', () => {
    it('updates statMultipliers on all phases using already-modified base values', () => {
      // Note: the code uses newEnemy.statMultipliers (after adding 0.7/0.3 to the base),
      // so phases get an additional +0.7/+0.3 on top of the base mutation.
      // Base: undefined → hp=1+0.7=1.7; phase: 1.7+0.7=2.4 (hp), 1.3+0.3=1.6 (power).
      const phase: Partial<EnemyEntity> = {
        name: 'Phase2',
        statMultipliers: { hp: 1, power: 1 },
        spawnCondition: undefined,
      };
      const result = twisted(makeEnemy({ phases: [phase as EnemyEntity] }));
      expect(result.phases?.[0].statMultipliers?.hp).toBeCloseTo(2.4);
      expect(result.phases?.[0].statMultipliers?.power).toBeCloseTo(1.6);
    });

    it('adds buffs to phase spawnCondition', () => {
      rngValue = 2;
      const phase: Partial<EnemyEntity> = {
        name: 'Phase2',
        spawnCondition: undefined,
      };
      const result = twisted(makeEnemy({ phases: [phase as EnemyEntity] }));
      expect(result.phases?.[0].spawnCondition?.buffs).toHaveLength(2);
    });

    it('phase buffs are the same as base enemy buffs', () => {
      rngValue = 2;
      const phase: Partial<EnemyEntity> = { name: 'Phase2' };
      const result = twisted(makeEnemy({ phases: [phase as EnemyEntity] }));
      const baseBuffNames = result.spawnCondition?.buffs.map((b) => b.name);
      const phaseBuffNames = result.phases?.[0].spawnCondition?.buffs.map((b) => b.name);
      expect(phaseBuffNames).toEqual(baseBuffNames);
    });

    it('does not modify phases when enemy has no phases', () => {
      const result = twisted(makeEnemy({ phases: undefined }));
      expect(result.phases).toBeUndefined();
    });
  });
});

// ---------------------------------------------------------------------------
// fixImagePaths()
// ---------------------------------------------------------------------------

describe('fixImagePaths', () => {
  it('returns false for null', () => {
    expect(fixImagePaths(null)).toBe(false);
  });

  it('returns false for undefined', () => {
    expect(fixImagePaths(undefined)).toBe(false);
  });

  it('returns false for a number', () => {
    expect(fixImagePaths(42)).toBe(false);
  });

  it('returns false for a plain string without file:/// prefix', () => {
    expect(fixImagePaths('some/path/image.png')).toBe(false);
  });

  it('returns false for an empty object', () => {
    expect(fixImagePaths({})).toBe(false);
  });

  it('returns false for an empty array', () => {
    expect(fixImagePaths([])).toBe(false);
  });

  it('returns false for an object with no file:/// values', () => {
    const obj = { name: 'hello', value: 42, nested: { a: 'b' } };
    expect(fixImagePaths(obj)).toBe(false);
  });

  it('returns true when an object property contains file:/// path', () => {
    const obj = { image: 'file:///old/path/to/image.png' };
    expect(fixImagePaths(obj)).toBe(true);
  });

  it('replaces file:/// path in object property', () => {
    const obj = { image: 'file:///old/path/to/image.png' };
    fixImagePaths(obj);
    expect(obj.image).not.toBe('file:///old/path/to/image.png');
    expect(obj.image).not.toContain('file:///');
  });

  it('preserves the filename when replacing a file:/// path', () => {
    const obj = { image: 'file:///C:/some/deep/path/myImage.png' };
    fixImagePaths(obj);
    expect(obj.image).toContain('myImage.png');
  });

  it('returns true when a nested object property contains file:/// path', () => {
    const obj = { player: { image: 'file:///old/path/image.png' } };
    expect(fixImagePaths(obj)).toBe(true);
  });

  it('fixes nested file:/// path', () => {
    const obj = { player: { image: 'file:///old/path/image.png' } };
    fixImagePaths(obj);
    expect(obj.player.image).not.toContain('file:///');
  });

  it('returns true when array element contains file:/// path', () => {
    const arr = [{ img: 'file:///old/path/test.png' }];
    expect(fixImagePaths(arr)).toBe(true);
  });

  it('fixes file:/// path in array element object', () => {
    const arr = [{ img: 'file:///old/path/test.png' }];
    fixImagePaths(arr);
    expect(arr[0].img).not.toContain('file:///');
  });

  it('fixes multiple file:/// paths in the same object', () => {
    const obj = {
      image1: 'file:///path/a.png',
      image2: 'file:///path/b.png',
      normal: 'no-change',
    };
    const result = fixImagePaths(obj);
    expect(result).toBe(true);
    expect(obj.image1).not.toContain('file:///');
    expect(obj.image2).not.toContain('file:///');
    expect(obj.normal).toBe('no-change');
  });

  it('does not change properties that are not file:/// paths', () => {
    const obj = { name: 'hero', image: 'file:///path/hero.png' };
    fixImagePaths(obj);
    expect(obj.name).toBe('hero');
  });
});
