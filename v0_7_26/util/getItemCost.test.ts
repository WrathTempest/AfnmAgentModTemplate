import { describe, it, expect } from 'vitest';
import { getItemCost, getItemCostMult } from './getItemCost';
import { TreasureItem } from '../types/item';
import { buyItemCostMap } from '../types/item';
import { realmScaling } from '../types/realm';
import { rarityCostScaling } from '../types/rarity';

// Minimal treasure item stub for testing
const makeTreasure = (overrides: Partial<TreasureItem> = {}): TreasureItem => ({
  kind: 'treasure',
  name: 'TestItem',
  description: 'A test item',
  icon: 'test.webp',
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  ...overrides,
});

describe('getItemCostMult', () => {
  it('returns a value between 0.9 and 1.1 (exclusive) for any item name', () => {
    for (const name of ['TestItem', 'AnotherItem', 'IronOre', 'xyz']) {
      const mult = getItemCostMult(name);
      expect(mult).toBeGreaterThanOrEqual(0.9);
      expect(mult).toBeLessThanOrEqual(1.1);
    }
  });

  it('is deterministic — same name always gives same multiplier', () => {
    const name = 'ConsistentItem';
    expect(getItemCostMult(name)).toBe(getItemCostMult(name));
  });

  it('different names produce different multipliers', () => {
    // Not guaranteed but Prando seeding makes collisions extremely rare for distinct names
    const multsAreIdentical =
      getItemCostMult('AlphaItem') === getItemCostMult('BetaItem') &&
      getItemCostMult('AlphaItem') === getItemCostMult('GammaItem');
    expect(multsAreIdentical).toBe(false);
  });
});

describe('getItemCost', () => {
  describe('base cost calculation', () => {
    it('computes base cost from kind, realm, and rarity', () => {
      const item = makeTreasure({ name: 'BaseTestItem' });
      // base = floor(buyItemCostMap['treasure'] * realmScaling['bodyForging'] * rarityCostScaling['mundane'] * getItemCostMult('BaseTestItem'))
      const expectedBase =
        buyItemCostMap['treasure'] *
        realmScaling['bodyForging'] *
        rarityCostScaling['mundane'] *
        getItemCostMult('BaseTestItem');
      expect(getItemCost(item)).toBe(Math.floor(expectedBase));
    });

    it('scales with realm — higher realms cost more', () => {
      const base = getItemCost(makeTreasure({ name: 'RealmTestX' }));
      const higher = getItemCost(makeTreasure({ name: 'RealmTestX', realm: 'coreFormation' }));
      expect(higher).toBeGreaterThan(base);
    });

    it('treats realm="any" as bodyForging for cost calculation', () => {
      const anyRealm = getItemCost(makeTreasure({ name: 'AnyRealm1', realm: 'any' }));
      const bodyForging = getItemCost(makeTreasure({ name: 'AnyRealm1', realm: 'bodyForging' }));
      expect(anyRealm).toBe(bodyForging);
    });

    it('scales with rarity — higher rarity costs more', () => {
      const mundane = getItemCost(makeTreasure({ name: 'RarityX', rarity: 'mundane' }));
      const transcendent = getItemCost(makeTreasure({ name: 'RarityX', rarity: 'transcendent' }));
      expect(transcendent).toBeGreaterThan(mundane);
      // transcendent scaling = 4x mundane scaling (4.0 vs 1.0)
      expect(transcendent / mundane).toBeCloseTo(4.0, 0);
    });
  });

  describe('valueTier modifier', () => {
    it('multiplies cost by valueTier when positive', () => {
      const base = getItemCost(makeTreasure({ name: 'VTierTest' }));
      const with2 = getItemCost(makeTreasure({ name: 'VTierTest', valueTier: 2 }));
      // valueTier=2 doubles; exact depends on floor interaction but should roughly double
      const baseMult =
        buyItemCostMap['treasure'] *
        realmScaling['bodyForging'] *
        rarityCostScaling['mundane'] *
        getItemCostMult('VTierTest');
      expect(getItemCost(makeTreasure({ name: 'VTierTest', valueTier: 2 }))).toBe(
        Math.floor(baseMult * 2),
      );
      expect(getItemCost(makeTreasure({ name: 'VTierTest', valueTier: 3 }))).toBe(
        Math.floor(baseMult * 3),
      );
    });

    it('treats valueTier=0 same as no valueTier (multiplier of 1)', () => {
      const none = getItemCost(makeTreasure({ name: 'VTierZero' }));
      const zero = getItemCost(makeTreasure({ name: 'VTierZero', valueTier: 0 }));
      expect(none).toBe(zero);
    });
  });

  describe('enchantment modifier', () => {
    it('adds enchantment cost bonus based on enchantment rarity', () => {
      const baseMult =
        buyItemCostMap['treasure'] *
        realmScaling['bodyForging'] *
        rarityCostScaling['mundane'] *
        getItemCostMult('EnchTest');

      // mundane enchantment: rarities.indexOf('mundane') = 0 → factor = 1 + (0+1)*0.075 = 1.075
      const mundaneEnch = getItemCost(
        makeTreasure({
          name: 'EnchTest',
          enchantment: { rarity: 'mundane', kind: 'treasure' } as TreasureItem['enchantment'],
        }),
      );
      expect(mundaneEnch).toBe(Math.floor(baseMult * (1 + (0 + 1) * 0.075)));

      // transcendent enchantment: index 5 → factor = 1 + (5+1)*0.075 = 1.45
      const transcEnch = getItemCost(
        makeTreasure({
          name: 'EnchTest',
          enchantment: { rarity: 'transcendent', kind: 'treasure' } as TreasureItem['enchantment'],
        }),
      );
      expect(transcEnch).toBe(Math.floor(baseMult * (1 + (5 + 1) * 0.075)));
    });

    it('no enchantment means no enchantment bonus (factor 1)', () => {
      const base = getItemCost(makeTreasure({ name: 'NoEnch' }));
      const baseMult =
        buyItemCostMap['treasure'] *
        realmScaling['bodyForging'] *
        rarityCostScaling['mundane'] *
        getItemCostMult('NoEnch');
      expect(base).toBe(Math.floor(baseMult));
    });
  });

  describe('augment quality modifier', () => {
    it('multiplies cost by (1 + quality * 0.125)', () => {
      const baseMult =
        buyItemCostMap['treasure'] *
        realmScaling['bodyForging'] *
        rarityCostScaling['mundane'] *
        getItemCostMult('QualTest');

      const q2 = getItemCost(
        makeTreasure({ name: 'QualTest', harmonyAugment: { type: 'forge', quality: 2 } }),
      );
      expect(q2).toBe(Math.floor(baseMult * (1 + 2 * 0.125)));

      const q4 = getItemCost(
        makeTreasure({ name: 'QualTest', harmonyAugment: { type: 'forge', quality: 4 } }),
      );
      expect(q4).toBe(Math.floor(baseMult * (1 + 4 * 0.125)));
    });

    it('quality=0 applies no bonus', () => {
      const none = getItemCost(makeTreasure({ name: 'QualZero' }));
      const zero = getItemCost(
        makeTreasure({ name: 'QualZero', harmonyAugment: { type: 'forge', quality: 0 } }),
      );
      expect(none).toBe(zero);
    });
  });

  describe('hiddenPotential modifier', () => {
    it('multiplies cost by (1 + hiddenPotential * 0.075)', () => {
      const baseMult =
        buyItemCostMap['treasure'] *
        realmScaling['bodyForging'] *
        rarityCostScaling['mundane'] *
        getItemCostMult('HpTest');

      const hp4 = getItemCost(makeTreasure({ name: 'HpTest', hiddenPotential: 4 }));
      expect(hp4).toBe(Math.floor(baseMult * (1 + 4 * 0.075)));
    });

    it('no hiddenPotential means no bonus', () => {
      const base = getItemCost(makeTreasure({ name: 'HpNone' }));
      const baseMult =
        buyItemCostMap['treasure'] *
        realmScaling['bodyForging'] *
        rarityCostScaling['mundane'] *
        getItemCostMult('HpNone');
      expect(base).toBe(Math.floor(baseMult));
    });
  });
});
