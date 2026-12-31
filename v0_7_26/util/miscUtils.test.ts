import { describe, expect, it } from 'vitest';
import { createEnchantmentMap } from './createEnchantmentMap';
import { corrupted } from './corrupted';
import { getExplorationUnlockFlag } from './locationUtils';
import { getBattlesenseBonus } from './getBattlesenseBonus';
import { normalizeVersion } from './versionMigrator';
import type { Enchantment } from '../types/item';
import type { EnemyEntity } from '../types/entity';
import type { GameLocation, ExplorationLink } from '../types/location';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const makeEnchantment = (
  realm: Enchantment['realm'],
  rarity: Enchantment['rarity'],
  name: string,
): Enchantment => ({
  kind: 'test',
  realm,
  rarity,
  itemKind: 'clothing',
  name,
});

/** Minimal EnemyEntity for testing `corrupted` — omits optional fields. */
const makeEnemy = (overrides: Partial<EnemyEntity> = {}): EnemyEntity =>
  ({
    name: 'TestMonster',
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

const makeLocation = (name: string): GameLocation =>
  ({
    name,
    description: '',
    image: '',
    icon: '',
    screenEffect: 'none',
    music: 'combat1',
    ambience: 'outdoor',
    position: { x: 0, y: 0 },
    size: 'normal',
    unlocks: [],
  }) as unknown as GameLocation;

const makeExplorationLink = (exploration: number): ExplorationLink =>
  ({
    exploration,
    location: makeLocation('child'),
  }) as unknown as ExplorationLink;

// ---------------------------------------------------------------------------
// createEnchantmentMap
// ---------------------------------------------------------------------------

describe('createEnchantmentMap', () => {
  it('maps a single enchantment to its realm and rarity', () => {
    const e = makeEnchantment('mundane', 'mundane', 'Basic Stitch');
    const map = createEnchantmentMap([e]);
    expect(map.mundane.mundane).toBe(e);
  });

  it('maps multiple enchantments across different realms', () => {
    const e1 = makeEnchantment('mundane', 'mundane', 'Cloth A');
    const e2 = makeEnchantment('bodyForging', 'qitouched', 'Cloth B');
    const map = createEnchantmentMap([e1, e2]);
    expect(map.mundane.mundane).toBe(e1);
    expect(map.bodyForging.qitouched).toBe(e2);
  });

  it('maps two enchantments in the same realm but different rarities', () => {
    const common = makeEnchantment('coreFormation', 'mundane', 'Common Weave');
    const epic = makeEnchantment('coreFormation', 'empowered', 'Epic Weave');
    const map = createEnchantmentMap([common, epic]);
    expect(map.coreFormation.mundane).toBe(common);
    expect(map.coreFormation.empowered).toBe(epic);
  });

  it('later enchantment overwrites an earlier one for the same realm/rarity', () => {
    const first = makeEnchantment('mundane', 'qitouched', 'First');
    const second = makeEnchantment('mundane', 'qitouched', 'Second');
    const map = createEnchantmentMap([first, second]);
    expect(map.mundane.qitouched.name).toBe('Second');
  });

  it('returns empty object for an empty input array', () => {
    const map = createEnchantmentMap([]);
    expect(Object.keys(map)).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// corrupted
// ---------------------------------------------------------------------------

describe('corrupted', () => {
  it('sets displayName to a "Corrupted Noble" translatable', () => {
    const result = corrupted(makeEnemy({ name: 'River Serpent' }));
    const dn = result.displayName as { _translatable: true; key: string };
    expect(dn._translatable).toBe(true);
    expect(dn.key).toBe('Corrupted Noble');
  });

  it('adds 0.35 to hp when statMultipliers is absent', () => {
    const result = corrupted(makeEnemy());
    expect(result.statMultipliers?.hp).toBeCloseTo(1.35);
  });

  it('adds 0.35 to power when statMultipliers is absent', () => {
    const result = corrupted(makeEnemy());
    expect(result.statMultipliers?.power).toBeCloseTo(1.35);
  });

  it('stacks on top of existing statMultipliers', () => {
    const result = corrupted(makeEnemy({ statMultipliers: { hp: 2, power: 1.5 } }));
    expect(result.statMultipliers?.hp).toBeCloseTo(2.35);
    expect(result.statMultipliers?.power).toBeCloseTo(1.85);
  });

  it('does not mutate the original entity', () => {
    const original = makeEnemy({ name: 'Spider' });
    corrupted(original);
    expect(original.name).toBe('Spider');
    expect(original.displayName).toBeUndefined();
    expect(original.statMultipliers).toBeUndefined();
  });

  it('recursively corrupts phases', () => {
    const phase = makeEnemy({ name: 'Phase 2', statMultipliers: { hp: 1, power: 1 } });
    const result = corrupted(makeEnemy({ phases: [phase] }));
    const phaseDn = result.phases![0].displayName as { _translatable: true; key: string };
    expect(phaseDn._translatable).toBe(true);
    expect(phaseDn.key).toBe('Corrupted Noble');
    expect(result.phases![0].statMultipliers?.hp).toBeCloseTo(1.35);
  });
});

// ---------------------------------------------------------------------------
// getExplorationUnlockFlag
// ---------------------------------------------------------------------------

describe('getExplorationUnlockFlag', () => {
  it('concatenates location name and exploration number', () => {
    const loc = makeLocation('Nine Mountain Sect');
    const link = makeExplorationLink(1);
    expect(getExplorationUnlockFlag(loc, link)).toBe('NineMountainSectexploration1');
  });

  it('removes all spaces from the location name', () => {
    const loc = makeLocation('A B C D');
    const link = makeExplorationLink(3);
    expect(getExplorationUnlockFlag(loc, link)).toBe('ABCDexploration3');
  });

  it('handles a location name with no spaces', () => {
    const loc = makeLocation('Forest');
    const link = makeExplorationLink(2);
    expect(getExplorationUnlockFlag(loc, link)).toBe('Forestexploration2');
  });

  it('uses the exploration number from the link', () => {
    const loc = makeLocation('Cave');
    const link0 = makeExplorationLink(0);
    const link5 = makeExplorationLink(5);
    expect(getExplorationUnlockFlag(loc, link0)).toBe('Caveexploration0');
    expect(getExplorationUnlockFlag(loc, link5)).toBe('Caveexploration5');
  });
});

// ---------------------------------------------------------------------------
// getBattlesenseBonus
// ---------------------------------------------------------------------------

describe('getBattlesenseBonus', () => {
  it('returns 0 for 0 battlesense', () => {
    expect(getBattlesenseBonus(0)).toBe(0);
  });

  it('returns Math.ceil(battlesense / 5)', () => {
    expect(getBattlesenseBonus(5)).toBe(1);
    expect(getBattlesenseBonus(10)).toBe(2);
    expect(getBattlesenseBonus(25)).toBe(5);
  });

  it('rounds up fractional results', () => {
    expect(getBattlesenseBonus(1)).toBe(1); // ceil(0.2) = 1
    expect(getBattlesenseBonus(6)).toBe(2); // ceil(1.2) = 2
    expect(getBattlesenseBonus(9)).toBe(2); // ceil(1.8) = 2
  });

  it('returns 1 for battlesense values 1-5', () => {
    for (let i = 1; i <= 5; i++) {
      expect(getBattlesenseBonus(i)).toBe(1);
    }
  });
});

// ---------------------------------------------------------------------------
// normalizeVersion (from versionMigrator)
// ---------------------------------------------------------------------------

describe('normalizeVersion', () => {
  it('returns the version unchanged when there is no build suffix', () => {
    expect(normalizeVersion('1.2.3')).toBe('1.2.3');
  });

  it('strips a -patreon suffix', () => {
    expect(normalizeVersion('0.5.26-patreon')).toBe('0.5.26');
  });

  it('strips a nightly date suffix', () => {
    expect(normalizeVersion('0.6.3-2026-02-22-nightly')).toBe('0.6.3');
  });

  it('strips a simple -steam suffix', () => {
    expect(normalizeVersion('1.0.0-steam')).toBe('1.0.0');
  });

  it('handles a version with no dots (edge case)', () => {
    expect(normalizeVersion('1-beta')).toBe('1');
  });
});
