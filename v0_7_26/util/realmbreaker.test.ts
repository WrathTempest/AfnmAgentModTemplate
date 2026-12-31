import { describe, it, expect } from 'vitest';
import type { EnemyEntity, Item } from '../types';
import { realmbreaker } from './realmbreaker';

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
// realmbreaker()
// ---------------------------------------------------------------------------

describe('realmbreaker', () => {
  it('returns exactly 6 variants', () => {
    const results = realmbreaker(makeEnemy());
    expect(results).toHaveLength(6);
  });

  it('appends " Realmbreaker" to name on each variant', () => {
    const results = realmbreaker(makeEnemy({ name: 'Stone Crab' }));
    for (const enemy of results) {
      expect(enemy.name).toBe('Stone Crab Realmbreaker');
    }
  });

  it('does not mutate the original enemy', () => {
    const original = makeEnemy({ name: 'Wolf' });
    realmbreaker(original);
    expect(original.name).toBe('Wolf');
    expect(original.drops).toHaveLength(0);
    expect(original.statMultipliers).toBeUndefined();
    expect(original.spawnCondition).toBeUndefined();
  });

  it('sets displayName to a TranslatableString object on each variant', () => {
    const results = realmbreaker(makeEnemy({ name: 'Wolf' }));
    for (const enemy of results) {
      expect(enemy.displayName).toBeDefined();
      expect(typeof enemy.displayName).toBe('object');
    }
  });

  it('uses displayName over name in the tr call when displayName is present', () => {
    const results = realmbreaker(makeEnemy({ name: 'Wolf', displayName: 'Great Wolf' as any }));
    for (const enemy of results) {
      expect(enemy.displayName).toBeDefined();
      expect(typeof enemy.displayName).toBe('object');
    }
  });

  it('adds a realmbreaker core drop with chance 1 and amount 1', () => {
    const results = realmbreaker(makeEnemy({ realm: 'qiCondensation' }));
    for (const enemy of results) {
      const coreDrop = enemy.drops.find((d) => d.item.name.includes('Realmbreaker Core'));
      expect(coreDrop).toBeDefined();
      expect(coreDrop?.chance).toBe(1);
      expect(coreDrop?.amount).toBe(1);
    }
  });

  it('adds the realm-appropriate realmbreaker core', () => {
    const mundaneResults = realmbreaker(makeEnemy({ realm: 'mundane' }));
    const condensationResults = realmbreaker(makeEnemy({ realm: 'qiCondensation' }));

    const mundaneCore = mundaneResults[0].drops.find((d) => d.item.name.includes('Realmbreaker'));
    const condensationCore = condensationResults[0].drops.find((d) =>
      d.item.name.includes('Realmbreaker'),
    );

    expect(mundaneCore?.item.realm).toBe('mundane');
    expect(condensationCore?.item.realm).toBe('qiCondensation');
  });

  it('preserves existing drops and appends the core', () => {
    const existingDrop = {
      item: { name: 'Coin', kind: 'flare', stacks: 1 } as Item,
      chance: 0.5,
      amount: 2,
    };
    const results = realmbreaker(makeEnemy({ drops: [existingDrop] }));
    for (const enemy of results) {
      expect(enemy.drops).toHaveLength(2);
      expect(enemy.drops[0].item.name).toBe('Coin');
    }
  });

  it('sets statMultipliers hp and power to 1.4 when no prior multipliers', () => {
    const results = realmbreaker(makeEnemy());
    for (const enemy of results) {
      expect(enemy.statMultipliers?.hp).toBeCloseTo(1.4);
      expect(enemy.statMultipliers?.power).toBeCloseTo(1.4);
    }
  });

  it('stacks on top of existing statMultipliers', () => {
    const results = realmbreaker(makeEnemy({ statMultipliers: { hp: 1.5, power: 2.0 } }));
    for (const enemy of results) {
      expect(enemy.statMultipliers?.hp).toBeCloseTo(1.9);
      expect(enemy.statMultipliers?.power).toBeCloseTo(2.4);
    }
  });

  it('handles partial statMultipliers — only hp defined', () => {
    const results = realmbreaker(makeEnemy({ statMultipliers: { hp: 2.0 } }));
    for (const enemy of results) {
      expect(enemy.statMultipliers?.hp).toBeCloseTo(2.4);
      expect(enemy.statMultipliers?.power).toBeCloseTo(1.4);
    }
  });

  it('creates spawnCondition with the buff when none existed', () => {
    const results = realmbreaker(makeEnemy());
    for (const enemy of results) {
      expect(enemy.spawnCondition).toBeDefined();
      expect(enemy.spawnCondition?.buffs).toHaveLength(1);
    }
  });

  it('preserves existing spawnCondition hpMult and adds buff', () => {
    const existing = { hpMult: 0.5, buffs: [{ name: 'ExistingBuff' } as any] };
    const results = realmbreaker(makeEnemy({ spawnCondition: existing }));
    for (const enemy of results) {
      expect(enemy.spawnCondition?.hpMult).toBe(0.5);
      expect(enemy.spawnCondition?.buffs).toHaveLength(2);
    }
  });

  it('each variant has a distinct buff name in spawnCondition', () => {
    const results = realmbreaker(makeEnemy());
    const buffNames = results.map((e) => e.spawnCondition?.buffs.at(-1)?.name);
    const unique = new Set(buffNames);
    expect(unique.size).toBe(6);
  });

  it('uses the 6 expected realmbreaker buff names', () => {
    const results = realmbreaker(makeEnemy());
    const buffNames = results.map((e) => e.spawnCondition?.buffs.at(-1)?.name);
    expect(buffNames).toEqual([
      'Realmbreaker Surge',
      'Realmbreaker Protection',
      'Realmbreaker Fury',
      'Realmbreaker Resilience',
      'Realmbreaker Regeneration',
      'Realmbreaker Accuracy',
    ]);
  });

  it('all variants share the same modified name, drops, and statMultipliers', () => {
    const results = realmbreaker(makeEnemy({ name: 'Demon' }));
    const [first, ...rest] = results;
    for (const enemy of rest) {
      expect(enemy.name).toBe(first.name);
      expect(enemy.drops.length).toBe(first.drops.length);
      expect(enemy.statMultipliers).toEqual(first.statMultipliers);
    }
  });

  it('variants are independent — mutating one does not affect others', () => {
    const results = realmbreaker(makeEnemy());
    results[0].name = 'Modified';
    expect(results[1].name).toBe('TestBeast Realmbreaker');
  });
});

// ---------------------------------------------------------------------------
// realmbreaker() — phase handling
// ---------------------------------------------------------------------------

describe('realmbreaker — phases', () => {
  const makePhase = (overrides: Partial<EnemyEntity> = {}): EnemyEntity =>
    makeEnemy({ ...overrides });

  it('enhances each phase statMultipliers by 0.4', () => {
    const phase = makePhase({ statMultipliers: { hp: 1.2, power: 1.5 } });
    const results = realmbreaker(makeEnemy({ phases: [phase] }));
    for (const enemy of results) {
      expect(enemy.phases?.[0].statMultipliers?.hp).toBeCloseTo(1.6);
      expect(enemy.phases?.[0].statMultipliers?.power).toBeCloseTo(1.9);
    }
  });

  it('sets phase statMultipliers to 1.4 when phase had none', () => {
    const phase = makePhase();
    const results = realmbreaker(makeEnemy({ phases: [phase] }));
    for (const enemy of results) {
      expect(enemy.phases?.[0].statMultipliers?.hp).toBeCloseTo(1.4);
      expect(enemy.phases?.[0].statMultipliers?.power).toBeCloseTo(1.4);
    }
  });

  it('adds the matching buff to each phase spawnCondition', () => {
    const phase = makePhase();
    const results = realmbreaker(makeEnemy({ phases: [phase] }));
    for (const [idx, enemy] of results.entries()) {
      const phaseBuff = enemy.phases?.[0].spawnCondition?.buffs.at(-1)?.name;
      const topBuff = enemy.spawnCondition?.buffs.at(-1)?.name;
      expect(phaseBuff).toBe(topBuff);
    }
  });

  it('does not mutate the original phase object', () => {
    const phase = makePhase({ name: 'Phase1' });
    const enemy = makeEnemy({ phases: [phase] });
    realmbreaker(enemy);
    expect(enemy.phases?.[0].name).toBe('Phase1');
    expect(enemy.phases?.[0].statMultipliers).toBeUndefined();
  });

  it('handles multiple phases', () => {
    const phases = [makePhase({ name: 'P1' }), makePhase({ name: 'P2' })];
    const results = realmbreaker(makeEnemy({ phases }));
    for (const enemy of results) {
      expect(enemy.phases).toHaveLength(2);
      expect(enemy.phases?.[0].statMultipliers?.hp).toBeCloseTo(1.4);
      expect(enemy.phases?.[1].statMultipliers?.hp).toBeCloseTo(1.4);
    }
  });
});
