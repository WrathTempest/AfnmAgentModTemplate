import { describe, expect, test } from 'vitest';
import { alpha, alphaPlus } from './alphaBuff';
import { scaleEnemy } from './scaleEnemy';
import type { EnemyEntity } from '../types/entity';
import type { TreasureItem, TrophyItem } from '../types/item';
import type { TranslatableString } from '../types/translatable';
import type { Technique } from '../types/technique';

// ---------------------------------------------------------------------------
// Minimal item stubs
// ---------------------------------------------------------------------------

const makeTreasureItem = (name: string): TreasureItem => ({
  kind: 'treasure',
  name,
  description: { _translatable: true, key: name } as TranslatableString,
  icon: 'icon',
  stacks: 1,
  rarity: 'mundane',
  realm: 'any',
});

const makeTrophyItem = (name: string): TrophyItem => ({
  kind: 'trophy',
  name,
  description: { _translatable: true, key: name } as TranslatableString,
  icon: 'icon',
  stacks: 1,
  rarity: 'mundane',
  realm: 'any',
  hint: 'hint',
  achievementID: 'test-id',
});

// ---------------------------------------------------------------------------
// Minimal technique stub
// ---------------------------------------------------------------------------

const makeTechnique = (): Technique => ({
  name: 'Stub Technique',
  icon: '',
  type: 'none',
  effects: [],
});

// ---------------------------------------------------------------------------
// Minimal enemy entity helper
// ---------------------------------------------------------------------------

const makeEnemy = (overrides: Partial<EnemyEntity> = {}): EnemyEntity => ({
  name: 'Test Beast',
  image: 'beast.png',
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'short',
  stances: [{ name: 'Stance A', techniques: [makeTechnique()] }],
  stanceRotation: [],
  rotationOverrides: [],
  drops: [],
  ...overrides,
});

// ---------------------------------------------------------------------------
// alpha()
// ---------------------------------------------------------------------------

describe('alpha', () => {
  test('appends Alpha to name', () => {
    const enemy = makeEnemy();
    expect(alpha(enemy).name).toBe('Test Beast Alpha');
  });

  test('sets displayName to a translatable with Alpha suffix', () => {
    const enemy = makeEnemy({
      displayName: { _translatable: true, key: 'Forest Beast' } as TranslatableString,
    });
    const result = alpha(enemy);
    const dn = result.displayName as TranslatableString;
    expect(dn._translatable).toBe(true);
    expect(dn.key).toBe('{name} Alpha');
  });

  test('multiplies imageScale by 1.2', () => {
    const enemy = makeEnemy({ imageScale: 2 });
    expect(alpha(enemy).imageScale).toBeCloseTo(2.4);
  });

  test('doubles drops for non-Spirit-Core non-trophy items', () => {
    const enemy = makeEnemy({
      drops: [{ item: makeTreasureItem('Wolf Pelt'), amount: 3, chance: 1 }],
    });
    expect(alpha(enemy).drops[0].amount).toBe(6);
  });

  test('keeps amount for Spirit Core drops', () => {
    const enemy = makeEnemy({
      drops: [{ item: makeTreasureItem('Spirit Core (Early)'), amount: 1, chance: 1 }],
    });
    expect(alpha(enemy).drops[0].amount).toBe(1);
  });

  test('keeps amount for trophy drops', () => {
    const enemy = makeEnemy({
      drops: [{ item: makeTrophyItem('Beast Trophy'), amount: 1, chance: 1 }],
    });
    expect(alpha(enemy).drops[0].amount).toBe(1);
  });

  test('sets shardMult to 1.5 when undefined', () => {
    const enemy = makeEnemy();
    expect(alpha(enemy).shardMult).toBeCloseTo(1.5);
  });

  test('multiplies existing shardMult by 1.5', () => {
    const enemy = makeEnemy({ shardMult: 2 });
    expect(alpha(enemy).shardMult).toBeCloseTo(3);
  });

  test('sets statMultipliers.hp to 1.3 when undefined', () => {
    const enemy = makeEnemy();
    expect(alpha(enemy).statMultipliers?.hp).toBeCloseTo(1.3);
  });

  test('sets statMultipliers.power to 1.3 when undefined', () => {
    const enemy = makeEnemy();
    expect(alpha(enemy).statMultipliers?.power).toBeCloseTo(1.3);
  });

  test('adds 0.3 to existing statMultipliers.hp', () => {
    const enemy = makeEnemy({ statMultipliers: { hp: 2, power: 1 } });
    expect(alpha(enemy).statMultipliers?.hp).toBeCloseTo(2.3);
  });

  test('adds 0.3 to existing statMultipliers.power', () => {
    const enemy = makeEnemy({ statMultipliers: { hp: 1, power: 1.5 } });
    expect(alpha(enemy).statMultipliers?.power).toBeCloseTo(1.8);
  });

  test('does not mutate the original enemy', () => {
    const enemy = makeEnemy({ imageScale: 1, shardMult: 1 });
    alpha(enemy);
    expect(enemy.name).toBe('Test Beast');
    expect(enemy.imageScale).toBe(1);
    expect(enemy.shardMult).toBe(1);
  });

  test('recursively applies alpha to phases', () => {
    const phase = makeEnemy({ name: 'Phase 2', imageScale: 1 });
    const enemy = makeEnemy({ phases: [phase] });
    const result = alpha(enemy);
    expect(result.phases![0].name).toBe('Phase 2 Alpha');
    expect(result.phases![0].imageScale).toBeCloseTo(1.2);
  });
});

// ---------------------------------------------------------------------------
// alphaPlus()
// ---------------------------------------------------------------------------

describe('alphaPlus', () => {
  test('appends Alpha+ to name', () => {
    const enemy = makeEnemy();
    expect(alphaPlus(enemy).name).toBe('Test Beast Alpha+');
  });

  test('multiplies imageScale by 1.35', () => {
    const enemy = makeEnemy({ imageScale: 2 });
    expect(alphaPlus(enemy).imageScale).toBeCloseTo(2.7);
  });

  test('triples drops for non-Spirit-Core non-trophy items', () => {
    const enemy = makeEnemy({
      drops: [{ item: makeTreasureItem('Wolf Pelt'), amount: 2, chance: 1 }],
    });
    expect(alphaPlus(enemy).drops[0].amount).toBe(6);
  });

  test('keeps amount for Spirit Core drops', () => {
    const enemy = makeEnemy({
      drops: [{ item: makeTreasureItem('Spirit Core (Middle)'), amount: 1, chance: 1 }],
    });
    expect(alphaPlus(enemy).drops[0].amount).toBe(1);
  });

  test('keeps amount for trophy drops', () => {
    const enemy = makeEnemy({
      drops: [{ item: makeTrophyItem('Beast Trophy'), amount: 1, chance: 1 }],
    });
    expect(alphaPlus(enemy).drops[0].amount).toBe(1);
  });

  test('sets shardMult to 2 when undefined', () => {
    const enemy = makeEnemy();
    expect(alphaPlus(enemy).shardMult).toBeCloseTo(2);
  });

  test('multiplies existing shardMult by 2', () => {
    const enemy = makeEnemy({ shardMult: 1.5 });
    expect(alphaPlus(enemy).shardMult).toBeCloseTo(3);
  });

  test('sets statMultipliers.hp to 1.6 when undefined', () => {
    const enemy = makeEnemy();
    expect(alphaPlus(enemy).statMultipliers?.hp).toBeCloseTo(1.6);
  });

  test('sets statMultipliers.power to 1.6 when undefined', () => {
    const enemy = makeEnemy();
    expect(alphaPlus(enemy).statMultipliers?.power).toBeCloseTo(1.6);
  });

  test('adds 0.6 to existing statMultipliers.hp', () => {
    const enemy = makeEnemy({ statMultipliers: { hp: 2, power: 1 } });
    expect(alphaPlus(enemy).statMultipliers?.hp).toBeCloseTo(2.6);
  });

  test('recursively applies alphaPlus to phases', () => {
    const phase = makeEnemy({ name: 'Phase 2', imageScale: 1 });
    const enemy = makeEnemy({ phases: [phase] });
    const result = alphaPlus(enemy);
    expect(result.phases![0].name).toBe('Phase 2 Alpha+');
    expect(result.phases![0].imageScale).toBeCloseTo(1.35);
  });

  test('does not mutate the original enemy', () => {
    const enemy = makeEnemy({ imageScale: 1 });
    alphaPlus(enemy);
    expect(enemy.name).toBe('Test Beast');
    expect(enemy.imageScale).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// scaleEnemy()
// ---------------------------------------------------------------------------

describe('scaleEnemy', () => {
  test('sets realm on result', () => {
    const base = makeEnemy({ realm: 'bodyForging' });
    const result = scaleEnemy(base, 'qiCondensation', 'Middle');
    expect(result.realm).toBe('qiCondensation');
  });

  test('sets realmProgress on result', () => {
    const base = makeEnemy({ realmProgress: 'Early' });
    const result = scaleEnemy(base, 'qiCondensation', 'Middle');
    expect(result.realmProgress).toBe('Middle');
  });

  test('does not mutate original base realm', () => {
    const base = makeEnemy({ realm: 'bodyForging' });
    scaleEnemy(base, 'qiCondensation', 'Middle');
    expect(base.realm).toBe('bodyForging');
  });

  test('pads stance techniques to slot count (mundane = 2)', () => {
    // mundane has 2 slots; stance starts with 1 technique
    const base = makeEnemy({
      realm: 'bodyForging',
      stances: [{ name: 'Stance', techniques: [makeTechnique()] }],
    });
    const result = scaleEnemy(base, 'mundane', 'Early');
    expect(result.stances[0].techniques).toHaveLength(2);
  });

  test('pads all copies with the first technique', () => {
    const first = { ...makeTechnique(), name: 'First Tech' };
    const base = makeEnemy({
      stances: [{ name: 'Stance', techniques: [first] }],
    });
    // meridianOpening has 4 slots
    const result = scaleEnemy(base, 'meridianOpening', 'Early');
    expect(result.stances[0].techniques).toHaveLength(4);
    for (const t of result.stances[0].techniques) {
      expect(t.name).toBe('First Tech');
    }
  });

  test('does not truncate a stance that already has enough techniques', () => {
    const base = makeEnemy({
      stances: [
        { name: 'Stance', techniques: [makeTechnique(), makeTechnique(), makeTechnique()] },
      ],
    });
    // bodyForging has 3 slots; stance already has 3 techniques
    const result = scaleEnemy(base, 'bodyForging', 'Early');
    expect(result.stances[0].techniques).toHaveLength(3);
  });

  test('handles multiple stances independently', () => {
    const base = makeEnemy({
      stances: [
        { name: 'A', techniques: [makeTechnique()] },
        { name: 'B', techniques: [makeTechnique(), makeTechnique()] },
      ],
    });
    // bodyForging = 3 slots
    const result = scaleEnemy(base, 'bodyForging', 'Late');
    expect(result.stances[0].techniques).toHaveLength(3);
    expect(result.stances[1].techniques).toHaveLength(3);
  });
});
