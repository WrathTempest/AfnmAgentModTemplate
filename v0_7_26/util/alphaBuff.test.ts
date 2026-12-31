import { describe, it, expect } from 'vitest';
import { alpha, alphaPlus } from './alphaBuff';
import { EnemyEntity } from '../types/entity';
import { resolveEnglish } from './translation';

// Minimal EnemyEntity fixture — only fields used by alpha/alphaPlus are required
const makeEnemy = (overrides: Partial<EnemyEntity> = {}): EnemyEntity =>
  ({
    name: 'Wolf',
    image: 'wolf.png',
    imageScale: 1.0,
    realm: 'bodyForging',
    realmProgress: 'Early',
    difficulty: 'medium',
    battleLength: 'medium',
    stances: [],
    stanceRotation: [],
    rotationOverrides: [],
    drops: [],
    ...overrides,
  }) as unknown as EnemyEntity;

const makeDrop = (name: string, kind: string, amount: number) => ({
  item: { name, kind } as EnemyEntity['drops'][number]['item'],
  amount,
  chance: 1,
});

// ─── alpha ────────────────────────────────────────────────────────────────────

describe('alpha', () => {
  it('appends " Alpha" to name', () => {
    const result = alpha(makeEnemy({ name: 'Wolf' }));
    expect(result.name).toBe('Wolf Alpha');
  });

  it('sets displayName with Alpha suffix using original name', () => {
    const result = alpha(makeEnemy({ name: 'Wolf' }));
    expect(resolveEnglish(result.displayName!)).toBe('Wolf Alpha');
  });

  it('sets displayName using existing displayName if present', () => {
    const result = alpha(makeEnemy({ name: 'Wolf', displayName: 'Swift Wolf' }));
    expect(resolveEnglish(result.displayName!)).toBe('Swift Wolf Alpha');
  });

  it('multiplies imageScale by 1.2', () => {
    const result = alpha(makeEnemy({ imageScale: 1.0 }));
    expect(result.imageScale).toBeCloseTo(1.2);
  });

  it('multiplies imageScale by 1.2 when already scaled', () => {
    const result = alpha(makeEnemy({ imageScale: 2.0 }));
    expect(result.imageScale).toBeCloseTo(2.4);
  });

  it('doubles normal drop amounts', () => {
    const enemy = makeEnemy({ drops: [makeDrop('Bone', 'material', 3)] });
    const result = alpha(enemy);
    expect(result.drops[0].amount).toBe(6);
  });

  it('leaves Spirit Core drop amounts unchanged', () => {
    const enemy = makeEnemy({ drops: [makeDrop('Spirit Core', 'material', 3)] });
    const result = alpha(enemy);
    expect(result.drops[0].amount).toBe(3);
  });

  it('leaves trophy drop amounts unchanged', () => {
    const enemy = makeEnemy({ drops: [makeDrop('Wolf Fang', 'trophy', 2)] });
    const result = alpha(enemy);
    expect(result.drops[0].amount).toBe(2);
  });

  it('doubles only non-Spirit-Core, non-trophy drops when mixed', () => {
    const enemy = makeEnemy({
      drops: [
        makeDrop('Bone', 'material', 2),
        makeDrop('Wolf Spirit Core', 'material', 1),
        makeDrop('Pelt', 'trophy', 4),
      ],
    });
    const result = alpha(enemy);
    expect(result.drops[0].amount).toBe(4);
    expect(result.drops[1].amount).toBe(1);
    expect(result.drops[2].amount).toBe(4);
  });

  it('sets shardMult to 1.5 when not previously set', () => {
    const result = alpha(makeEnemy());
    expect(result.shardMult).toBeCloseTo(1.5);
  });

  it('multiplies existing shardMult by 1.5', () => {
    const result = alpha(makeEnemy({ shardMult: 2.0 }));
    expect(result.shardMult).toBeCloseTo(3.0);
  });

  it('sets statMultipliers to 1.3 when not previously set', () => {
    const result = alpha(makeEnemy());
    expect(result.statMultipliers?.hp).toBeCloseTo(1.3);
    expect(result.statMultipliers?.power).toBeCloseTo(1.3);
  });

  it('adds 0.3 to existing statMultipliers', () => {
    const result = alpha(makeEnemy({ statMultipliers: { hp: 1.5, power: 2.0 } }));
    expect(result.statMultipliers?.hp).toBeCloseTo(1.8);
    expect(result.statMultipliers?.power).toBeCloseTo(2.3);
  });

  it('adds 0.3 to partial statMultipliers (missing hp defaults to 1)', () => {
    const result = alpha(makeEnemy({ statMultipliers: { power: 1.5 } }));
    expect(result.statMultipliers?.hp).toBeCloseTo(1.3);
    expect(result.statMultipliers?.power).toBeCloseTo(1.8);
  });

  it('applies alpha recursively to phases', () => {
    const phase = makeEnemy({ name: 'Wolf Phase 2', imageScale: 1.0, drops: [] });
    const enemy = makeEnemy({ phases: [phase] });
    const result = alpha(enemy);
    expect(result.phases![0].name).toBe('Wolf Phase 2 Alpha');
    expect(result.phases![0].imageScale).toBeCloseTo(1.2);
  });

  it('does not mutate the original enemy', () => {
    const enemy = makeEnemy({
      name: 'Wolf',
      imageScale: 1.0,
      drops: [makeDrop('Bone', 'material', 2)],
    });
    const originalName = enemy.name;
    const originalScale = enemy.imageScale;
    alpha(enemy);
    expect(enemy.name).toBe(originalName);
    expect(enemy.imageScale).toBe(originalScale);
  });

  it('does not add phases when original has no phases', () => {
    const result = alpha(makeEnemy());
    expect(result.phases).toBeUndefined();
  });
});

// ─── alphaPlus ────────────────────────────────────────────────────────────────

describe('alphaPlus', () => {
  it('appends " Alpha+" to name', () => {
    const result = alphaPlus(makeEnemy({ name: 'Wolf' }));
    expect(result.name).toBe('Wolf Alpha+');
  });

  it('sets displayName with Alpha+ suffix using original name', () => {
    const result = alphaPlus(makeEnemy({ name: 'Wolf' }));
    expect(resolveEnglish(result.displayName!)).toBe('Wolf Alpha+');
  });

  it('sets displayName using existing displayName if present', () => {
    const result = alphaPlus(makeEnemy({ name: 'Wolf', displayName: 'Swift Wolf' }));
    expect(resolveEnglish(result.displayName!)).toBe('Swift Wolf Alpha+');
  });

  it('multiplies imageScale by 1.35', () => {
    const result = alphaPlus(makeEnemy({ imageScale: 1.0 }));
    expect(result.imageScale).toBeCloseTo(1.35);
  });

  it('multiplies imageScale by 1.35 when already scaled', () => {
    const result = alphaPlus(makeEnemy({ imageScale: 2.0 }));
    expect(result.imageScale).toBeCloseTo(2.7);
  });

  it('triples normal drop amounts', () => {
    const enemy = makeEnemy({ drops: [makeDrop('Bone', 'material', 2)] });
    const result = alphaPlus(enemy);
    expect(result.drops[0].amount).toBe(6);
  });

  it('leaves Spirit Core drop amounts unchanged', () => {
    const enemy = makeEnemy({ drops: [makeDrop('Spirit Core', 'material', 3)] });
    const result = alphaPlus(enemy);
    expect(result.drops[0].amount).toBe(3);
  });

  it('leaves trophy drop amounts unchanged', () => {
    const enemy = makeEnemy({ drops: [makeDrop('Wolf Trophy', 'trophy', 2)] });
    const result = alphaPlus(enemy);
    expect(result.drops[0].amount).toBe(2);
  });

  it('triples only non-Spirit-Core, non-trophy drops when mixed', () => {
    const enemy = makeEnemy({
      drops: [
        makeDrop('Bone', 'material', 1),
        makeDrop('Wolf Spirit Core', 'material', 2),
        makeDrop('Pelt', 'trophy', 3),
      ],
    });
    const result = alphaPlus(enemy);
    expect(result.drops[0].amount).toBe(3);
    expect(result.drops[1].amount).toBe(2);
    expect(result.drops[2].amount).toBe(3);
  });

  it('sets shardMult to 2 when not previously set', () => {
    const result = alphaPlus(makeEnemy());
    expect(result.shardMult).toBeCloseTo(2.0);
  });

  it('multiplies existing shardMult by 2', () => {
    const result = alphaPlus(makeEnemy({ shardMult: 1.5 }));
    expect(result.shardMult).toBeCloseTo(3.0);
  });

  it('sets statMultipliers to 1.6 when not previously set', () => {
    const result = alphaPlus(makeEnemy());
    expect(result.statMultipliers?.hp).toBeCloseTo(1.6);
    expect(result.statMultipliers?.power).toBeCloseTo(1.6);
  });

  it('adds 0.6 to existing statMultipliers', () => {
    const result = alphaPlus(makeEnemy({ statMultipliers: { hp: 1.5, power: 2.0 } }));
    expect(result.statMultipliers?.hp).toBeCloseTo(2.1);
    expect(result.statMultipliers?.power).toBeCloseTo(2.6);
  });

  it('adds 0.6 to partial statMultipliers (missing power defaults to 1)', () => {
    const result = alphaPlus(makeEnemy({ statMultipliers: { hp: 1.5 } }));
    expect(result.statMultipliers?.hp).toBeCloseTo(2.1);
    expect(result.statMultipliers?.power).toBeCloseTo(1.6);
  });

  it('applies alphaPlus recursively to phases', () => {
    const phase = makeEnemy({ name: 'Wolf Phase 2', imageScale: 1.0, drops: [] });
    const enemy = makeEnemy({ phases: [phase] });
    const result = alphaPlus(enemy);
    expect(result.phases![0].name).toBe('Wolf Phase 2 Alpha+');
    expect(result.phases![0].imageScale).toBeCloseTo(1.35);
  });

  it('does not mutate the original enemy', () => {
    const enemy = makeEnemy({
      name: 'Wolf',
      imageScale: 1.0,
      drops: [makeDrop('Bone', 'material', 2)],
    });
    const originalName = enemy.name;
    const originalScale = enemy.imageScale;
    alphaPlus(enemy);
    expect(enemy.name).toBe(originalName);
    expect(enemy.imageScale).toBe(originalScale);
  });

  it('does not add phases when original has no phases', () => {
    const result = alphaPlus(makeEnemy());
    expect(result.phases).toBeUndefined();
  });
});
