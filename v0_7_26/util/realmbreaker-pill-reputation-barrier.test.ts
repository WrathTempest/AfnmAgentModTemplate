import { basePhysicalStats } from '../types/stat';
import { getPhysicalStatValue } from './physicalStatScaling';
import { describe, expect, it } from 'vitest';
import { realmbreaker } from './realmbreaker';
import { getPillRealmMultiplier } from './getPillRealmMultiplier';
import { getReputationDiscount } from './getReputationDiscount';
import type { EnemyEntity } from '../types/entity';
import type { Technique } from '../types/technique';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const makeTechnique = (): Technique => ({
  name: 'Stub',
  icon: '',
  type: 'none',
  effects: [],
});

const makeEnemy = (overrides: Partial<EnemyEntity> = {}): EnemyEntity => ({
  name: 'Test Beast',
  image: 'beast.png',
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'short',
  stances: [{ name: 'S', techniques: [makeTechnique()] }],
  stanceRotation: [],
  rotationOverrides: [],
  drops: [],
  ...overrides,
});

// ---------------------------------------------------------------------------
// realmbreaker()
// ---------------------------------------------------------------------------

describe('realmbreaker', () => {
  it('returns exactly 6 variants (one per realmbreaker buff)', () => {
    const variants = realmbreaker(makeEnemy());
    expect(variants).toHaveLength(6);
  });

  it('appends " Realmbreaker" to the enemy name on every variant', () => {
    const variants = realmbreaker(makeEnemy({ name: 'Mountain Wolf' }));
    for (const variant of variants) {
      expect(variant.name).toBe('Mountain Wolf Realmbreaker');
    }
  });

  it('increases hp statMultiplier by 0.4 from default (1 → 1.4)', () => {
    const variants = realmbreaker(makeEnemy());
    for (const variant of variants) {
      expect(variant.statMultipliers?.hp).toBeCloseTo(1.4);
    }
  });

  it('increases power statMultiplier by 0.4 from default (1 → 1.4)', () => {
    const variants = realmbreaker(makeEnemy());
    for (const variant of variants) {
      expect(variant.statMultipliers?.power).toBeCloseTo(1.4);
    }
  });

  it('stacks on top of existing statMultipliers', () => {
    const enemy = makeEnemy({ statMultipliers: { hp: 2, power: 3 } });
    const variants = realmbreaker(enemy);
    for (const variant of variants) {
      expect(variant.statMultipliers?.hp).toBeCloseTo(2.4);
      expect(variant.statMultipliers?.power).toBeCloseTo(3.4);
    }
  });

  it('adds a realmbreaker core drop to every variant', () => {
    const variants = realmbreaker(makeEnemy({ realm: 'bodyForging' }));
    for (const variant of variants) {
      const coreDrop = variant.drops.find((d) =>
        (d.item.name as string).startsWith('Realmbreaker Core'),
      );
      expect(coreDrop).toBeDefined();
      expect(coreDrop?.chance).toBe(1);
      expect(coreDrop?.amount).toBe(1);
    }
  });

  it('each variant has exactly one spawnCondition buff', () => {
    const variants = realmbreaker(makeEnemy());
    for (const variant of variants) {
      expect(variant.spawnCondition?.buffs).toHaveLength(1);
    }
  });

  it('all 6 variants carry distinct buff names', () => {
    const variants = realmbreaker(makeEnemy());
    const buffNames = variants.map((v) => v.spawnCondition!.buffs[0].name);
    const unique = new Set(buffNames);
    expect(unique.size).toBe(6);
  });

  it('does not mutate the original enemy', () => {
    const original = makeEnemy();
    const originalDropCount = original.drops.length;
    realmbreaker(original);
    expect(original.name).toBe('Test Beast');
    expect(original.drops).toHaveLength(originalDropCount);
    expect(original.statMultipliers).toBeUndefined();
  });

  it('existing drops on the base enemy are preserved in each variant', () => {
    const enemy = makeEnemy({
      drops: [
        {
          item: {
            kind: 'material',
            name: 'Herb',
            icon: '',
            stacks: 1,
            rarity: 'mundane',
            realm: 'any',
            description: 'x',
          },
          chance: 0.5,
          amount: 1,
        },
      ],
    });
    const variants = realmbreaker(enemy);
    for (const variant of variants) {
      const herb = variant.drops.find((d) => d.item.name === 'Herb');
      expect(herb).toBeDefined();
    }
  });

  it('phases also get statMultiplier bumped by 0.4', () => {
    const phase: EnemyEntity = makeEnemy({ name: 'Phase 2', statMultipliers: { hp: 1, power: 1 } });
    const enemy = makeEnemy({ phases: [phase] });
    const variants = realmbreaker(enemy);
    for (const variant of variants) {
      expect(variant.phases![0].statMultipliers?.hp).toBeCloseTo(1.4);
      expect(variant.phases![0].statMultipliers?.power).toBeCloseTo(1.4);
    }
  });

  it('phases get the same spawnCondition buff as the variant', () => {
    const phase: EnemyEntity = makeEnemy({ name: 'Phase 2' });
    const enemy = makeEnemy({ phases: [phase] });
    const variants = realmbreaker(enemy);
    for (const variant of variants) {
      const variantBuff = variant.spawnCondition!.buffs[0].name;
      const phaseBuff = variant.phases![0].spawnCondition!.buffs[0].name;
      expect(phaseBuff).toBe(variantBuff);
    }
  });
});

// ---------------------------------------------------------------------------
// getPillRealmMultiplier()
// ---------------------------------------------------------------------------

describe('getPillRealmMultiplier', () => {
  it('mundane (index 0) returns 1.0', () => {
    expect(getPillRealmMultiplier('mundane')).toBeCloseTo(1.0);
  });

  it('bodyForging (index 1) returns 1.15', () => {
    expect(getPillRealmMultiplier('bodyForging')).toBeCloseTo(1.15);
  });

  it('qiCondensation (index 3) returns 1.45', () => {
    expect(getPillRealmMultiplier('qiCondensation')).toBeCloseTo(1.45);
  });

  it('pillarCreation (index 5) returns 1.75', () => {
    expect(getPillRealmMultiplier('pillarCreation')).toBeCloseTo(1.75);
  });

  it('soulAscension (index 9) returns 2.35', () => {
    expect(getPillRealmMultiplier('soulAscension')).toBeCloseTo(2.35);
  });

  it('multiplier increases monotonically with each realm', () => {
    const realms = [
      'mundane',
      'bodyForging',
      'meridianOpening',
      'qiCondensation',
      'coreFormation',
      'pillarCreation',
      'lifeFlourishing',
      'worldShaping',
      'innerGenesis',
      'soulAscension',
    ] as const;
    let prev = 0;
    for (const realm of realms) {
      const val = getPillRealmMultiplier(realm);
      expect(val).toBeGreaterThan(prev);
      prev = val;
    }
  });
});

// ---------------------------------------------------------------------------
// getReputationDiscount()
// ---------------------------------------------------------------------------

describe('getReputationDiscount', () => {
  it('zero reputation gives zero discount', () => {
    expect(getReputationDiscount(0)).toBe(0);
  });

  it('reputation below a full tier gives zero discount', () => {
    expect(getReputationDiscount(4)).toBe(0);
  });

  it('exactly one tier (5 reputation) gives 0.05 discount', () => {
    expect(getReputationDiscount(5)).toBeCloseTo(0.05);
  });

  it('two tiers (10 reputation) gives 0.10 discount', () => {
    expect(getReputationDiscount(10)).toBeCloseTo(0.1);
  });

  it('five tiers (25 reputation) gives 0.25 discount', () => {
    expect(getReputationDiscount(25)).toBeCloseTo(0.25);
  });

  it('partial tier above a threshold is floored (9 rep → same as 5)', () => {
    expect(getReputationDiscount(9)).toBeCloseTo(0.05);
  });
});

// ---------------------------------------------------------------------------
// maxbarrier()
// ---------------------------------------------------------------------------

describe('physical stat scaling: maxbarrier', () => {
  it('1 dantian at 1.0 scaling gives its signed barrier value', () => {
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 1 }) * 1.0),
    ).toBe(-10250);
  });

  it('1 dantian at 0.5 scaling gives its scaled signed barrier value', () => {
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 1 }) * 0.5),
    ).toBe(-5125);
  });

  it('10 dantian at 1.0 scaling gives 10000', () => {
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 10 }) * 1.0),
    ).toBe(10000);
  });

  it('result is floored (fractions are dropped)', () => {
    // 1 dantian gives -10250, and scaling 1.3 gives -13325.
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 1 }) * 1.3),
    ).toBe(-13325);
    // 3 dantian gives -5750, then scaling by one third gives -1916.66...
    expect(
      Math.floor(
        getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 3 }) * (1 / 3),
      ),
    ).toBe(-1917);
  });

  it('zero dantian gives its signed barrier value', () => {
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 0 }) * 2.0),
    ).toBe(-25000);
  });
});
