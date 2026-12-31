/**
 * Tests for ingredient variant matching.
 *
 * Background: many items in the game have quality tiers (Normal, Perfect, Sublime)
 * where the Perfect variant is suffixed with `+` and the Sublime variant with
 * ` S` (e.g. `Empowered Fusing Cauldron (V)` -> `Empowered Fusing Cauldron+ (V)`
 * and `Empowered Fusing Cauldron S (V)`). Recipes refer to the base name when
 * listing ingredients, but the player should still be able to satisfy the
 * requirement using any of the variants, otherwise crafting higher-quality
 * versions of a cauldron / artefact / pill and then using it as an ingredient
 * is silently blocked.
 *
 * These tests cover the helper that resolves an ingredient name to the full
 * list of compatible variants and the helpers that count / remove ingredients
 * across those variants. The failing test reproduces the exact reported bug:
 * the player has the Perfect variant of the Empowered Fusing Cauldron but
 * cannot use it as an ingredient.
 */

import { describe, it, expect } from 'vitest';
import {
  getIngredientVariantNames,
  countIngredientAcrossVariants,
  countIngredientAcrossVariantsDetailed,
  removeIngredientAcrossVariants,
} from './ingredientVariants';
import { InventoryItemState } from '../types/reduxState';

type Inv = { items: InventoryItemState[]; storage: InventoryItemState[] };

const inv = (items: InventoryItemState[], storage: InventoryItemState[] = []): Inv => ({
  items,
  storage,
});

const slot = (name: string, stacks: number): InventoryItemState => ({ name, stacks });

describe('getIngredientVariantNames', () => {
  it('returns the base, plus, and S variants for a realms-suffixed name', () => {
    // Issue #8014, the canonical named pair used by the Infused Cauldron Recipe.
    const variants = getIngredientVariantNames('Empowered Fusing Cauldron (V)');
    expect(variants).toEqual([
      'Empowered Fusing Cauldron (V)',
      'Empowered Fusing Cauldron+ (V)',
      'Empowered Fusing Cauldron S (V)',
    ]);
  });

  it('returns the base, plus, and S variants for a name without a realm suffix', () => {
    const variants = getIngredientVariantNames('Infused Cauldron');
    expect(variants).toEqual([
      'Infused Cauldron',
      'Infused Cauldron+',
      'Infused Cauldron S',
    ]);
  });

  it('preserves the parenthesised suffix exactly', () => {
    const variants = getIngredientVariantNames('Calming Mind Pill (XII)');
    expect(variants).toEqual([
      'Calming Mind Pill (XII)',
      'Calming Mind Pill+ (XII)',
      'Calming Mind Pill S (XII)',
    ]);
  });

  it('places the base name first so existing single-name callers keep working', () => {
    // The base name is always the first entry: pure base-only checks (e.g. the
    // recipe ingredient display) keep matching the original item, and any
    // cross-variant fan-out only happens when the base is insufficient.
    const variants = getIngredientVariantNames('Spirit Berry (Fire)');
    expect(variants[0]).toBe('Spirit Berry (Fire)');
  });

  it('returns the variant names for an item with no parenthesised suffix', () => {
    // Edge case: a base item that has no realm in its name. Variants are still
    // emitted, but the API stays symmetric regardless of the input shape.
    const variants = getIngredientVariantNames('Cosmic Droplet');
    expect(variants).toEqual([
      'Cosmic Droplet',
      'Cosmic Droplet+',
      'Cosmic Droplet S',
    ]);
  });

  it('appends higher-tier technique crystals of the same element', () => {
    const variants = getIngredientVariantNames('Technique Crystal II (Cloud)');
    expect(variants).toEqual([
      'Technique Crystal II (Cloud)',
      'Technique Crystal II+ (Cloud)',
      'Technique Crystal II S (Cloud)',
      'Technique Crystal III (Cloud)',
      'Technique Crystal IV (Cloud)',
      'Technique Crystal V (Cloud)',
      'Technique Crystal VI (Cloud)',
      'Technique Crystal VII (Cloud)',
      'Technique Crystal VIII (Cloud)',
      'Technique Crystal IX (Cloud)',
    ]);
  });

  it('does not walk below the recipe tier for technique crystals', () => {
    const variants = getIngredientVariantNames('Technique Crystal IV (Weapon)');
    expect(variants).toEqual([
      'Technique Crystal IV (Weapon)',
      'Technique Crystal IV+ (Weapon)',
      'Technique Crystal IV S (Weapon)',
      'Technique Crystal V (Weapon)',
      'Technique Crystal VI (Weapon)',
      'Technique Crystal VII (Weapon)',
      'Technique Crystal VIII (Weapon)',
      'Technique Crystal IX (Weapon)',
    ]);
  });

  it('returns only the three quality tiers for the highest defined crystal tier', () => {
    // IX is the top of the realm list, so no higher-tier substitute exists.
    const variants = getIngredientVariantNames('Technique Crystal IX (Fist)');
    expect(variants).toEqual([
      'Technique Crystal IX (Fist)',
      'Technique Crystal IX+ (Fist)',
      'Technique Crystal IX S (Fist)',
    ]);
  });

  it('keeps the element intact when fanning out across tiers', () => {
    const variants = getIngredientVariantNames('Technique Crystal III (Blood)');
    expect(variants).toContain('Technique Crystal IV (Blood)');
    expect(variants).toContain('Technique Crystal V (Blood)');
    expect(variants).toContain('Technique Crystal VI (Blood)');
    expect(variants).not.toContain('Technique Crystal IV (Cloud)');
  });
});

describe('countIngredientAcrossVariants', () => {
  it('counts the base item across inventory and storage', () => {
    const inventory = inv([slot('Empowered Fusing Cauldron (V)', 1)], [
      slot('Empowered Fusing Cauldron (V)', 2),
    ]);
    expect(countIngredientAcrossVariants(inventory, 'Empowered Fusing Cauldron (V)')).toBe(3);
  });

  it('counts the Perfect variant when the base is absent, reproduces issue #8014', () => {
    // The exact bug from the report: the player crafted the Perfect variant of
    // the cauldron and tried to use it as an ingredient. The original code only
    // matched the base name, so the count was 0.
    const inventory = inv([slot('Empowered Fusing Cauldron+ (V)', 1)]);
    expect(countIngredientAcrossVariants(inventory, 'Empowered Fusing Cauldron (V)')).toBe(1);
  });

  it('counts the Sublime variant when the base is absent', () => {
    const inventory = inv([slot('Empowered Fusing Cauldron S (V)', 2)]);
    expect(countIngredientAcrossVariants(inventory, 'Empowered Fusing Cauldron (V)')).toBe(2);
  });

  it('sums base + Perfect + Sublime across inventory and storage', () => {
    const inventory = inv(
      [slot('Empowered Fusing Cauldron (V)', 1), slot('Empowered Fusing Cauldron+ (V)', 2)],
      [slot('Empowered Fusing Cauldron S (V)', 3)],
    );
    expect(countIngredientAcrossVariants(inventory, 'Empowered Fusing Cauldron (V)')).toBe(6);
  });

  it('returns 0 when no variants are present', () => {
    const inventory = inv([slot('Cosmic Droplet', 5)]);
    expect(countIngredientAcrossVariants(inventory, 'Empowered Fusing Cauldron (V)')).toBe(0);
  });

  it('counts a higher-tier technique crystal as a stand-in, reproduces issue #9134', () => {
    const inventory = inv([slot('Technique Crystal V (Cloud)', 1)]);
    expect(countIngredientAcrossVariants(inventory, 'Technique Crystal I (Cloud)')).toBe(1);
  });

  it('sums base + higher-tier technique crystals across inventory and storage', () => {
    const inventory = inv(
      [slot('Technique Crystal I (Cloud)', 1), slot('Technique Crystal IV (Cloud)', 2)],
      [slot('Technique Crystal V (Cloud)', 3)],
    );
    expect(countIngredientAcrossVariants(inventory, 'Technique Crystal I (Cloud)')).toBe(6);
  });
});

describe('countIngredientAcrossVariantsDetailed (issue #11036)', () => {
  it('reports higher-tier crystals in inventoryCount when the base tier is absent', () => {
    const inventory = inv([slot('Technique Crystal V (Celestial)', 2)]);
    const result = countIngredientAcrossVariantsDetailed(
      inventory,
      'Technique Crystal III (Celestial)',
    );
    expect(result.inventoryCount).toBe(2);
    expect(result.storageCount).toBe(0);
    expect(result.totalCount).toBe(2);
  });

  it('reports higher-tier crystals in storageCount when stored but not in inventory', () => {
    const inventory = inv([], [slot('Technique Crystal V (Celestial)', 2)]);
    const result = countIngredientAcrossVariantsDetailed(
      inventory,
      'Technique Crystal III (Celestial)',
    );
    expect(result.inventoryCount).toBe(0);
    expect(result.storageCount).toBe(2);
    expect(result.totalCount).toBe(2);
  });

  it('reports zero inventoryCount when no variants are present at all', () => {
    const inventory = inv([slot('Technique Crystal V (Blood)', 1)]);
    const result = countIngredientAcrossVariantsDetailed(
      inventory,
      'Technique Crystal III (Celestial)',
    );
    expect(result.inventoryCount).toBe(0);
    expect(result.storageCount).toBe(0);
    expect(result.totalCount).toBe(0);
  });

  it('sums base + Perfect + Sublime variants for inventory and storage separately', () => {
    const inventory = inv(
      [slot('Empowered Fusing Cauldron (V)', 1), slot('Empowered Fusing Cauldron+ (V)', 2)],
      [slot('Empowered Fusing Cauldron S (V)', 3)],
    );
    const result = countIngredientAcrossVariantsDetailed(
      inventory,
      'Empowered Fusing Cauldron (V)',
    );
    expect(result.inventoryCount).toBe(3);
    expect(result.storageCount).toBe(3);
    expect(result.totalCount).toBe(6);
  });

  it('keeps the inventory/storage split for plain items that have no variants present', () => {
    const inventory = inv([slot('Cosmic Droplet', 5)]);
    const result = countIngredientAcrossVariantsDetailed(inventory, 'Empowered Fusing Cauldron (V)');
    expect(result.inventoryCount).toBe(0);
    expect(result.storageCount).toBe(0);
    expect(result.totalCount).toBe(0);
  });
});

describe('removeIngredientAcrossVariants', () => {
  it('takes from the base variant first', () => {
    const inventory = inv(
      [slot('Empowered Fusing Cauldron (V)', 3), slot('Empowered Fusing Cauldron+ (V)', 2)],
    );
    const removals = removeIngredientAcrossVariants(
      inventory,
      'Empowered Fusing Cauldron (V)',
      2,
    );
    expect(removals).toHaveLength(1);
    expect(removals[0]).toMatchObject({
      source: 'inventory',
      item: { name: 'Empowered Fusing Cauldron (V)', stacks: 2 },
    });
  });

  it('falls back to the Perfect variant when the base is insufficient', () => {
    // The bug case: the craft needs 1 cauldron, the player only has the Perfect
    // variant. The helper should consume that Perfect variant instead of failing.
    const inventory = inv([slot('Empowered Fusing Cauldron+ (V)', 1)]);
    const removals = removeIngredientAcrossVariants(
      inventory,
      'Empowered Fusing Cauldron (V)',
      1,
    );
    expect(removals).toHaveLength(1);
    expect(removals[0]).toMatchObject({
      source: 'inventory',
      item: { name: 'Empowered Fusing Cauldron+ (V)', stacks: 1 },
    });
  });

  it('falls back to the Sublime variant when base + Perfect are insufficient', () => {
    const inventory = inv([
      slot('Empowered Fusing Cauldron (V)', 1),
      slot('Empowered Fusing Cauldron+ (V)', 1),
      slot('Empowered Fusing Cauldron S (V)', 2),
    ]);
    const removals = removeIngredientAcrossVariants(
      inventory,
      'Empowered Fusing Cauldron (V)',
      3,
    );
    // Base takes 1, Perfect takes 1, Sublime supplies the remaining 1.
    const totals = removals.reduce<Record<string, number>>((acc, r) => {
      acc[r.item.name] = (acc[r.item.name] ?? 0) + r.item.stacks;
      return acc;
    }, {});
    expect(totals).toEqual({
      'Empowered Fusing Cauldron (V)': 1,
      'Empowered Fusing Cauldron+ (V)': 1,
      'Empowered Fusing Cauldron S (V)': 1,
    });
  });

  it('drains storage equally across variants', () => {
    const inventory = inv(
      [],
      [slot('Empowered Fusing Cauldron (V)', 1), slot('Empowered Fusing Cauldron+ (V)', 1)],
    );
    const removals = removeIngredientAcrossVariants(
      inventory,
      'Empowered Fusing Cauldron (V)',
      2,
    );
    expect(removals).toHaveLength(2);
    expect(removals).toContainEqual({
      source: 'storage',
      item: { name: 'Empowered Fusing Cauldron (V)', stacks: 1 },
    });
    expect(removals).toContainEqual({
      source: 'storage',
      item: { name: 'Empowered Fusing Cauldron+ (V)', stacks: 1 },
    });
  });

  it('returns an empty array when no variant is available', () => {
    const inventory = inv([slot('Cosmic Droplet', 5)]);
    const removals = removeIngredientAcrossVariants(
      inventory,
      'Empowered Fusing Cauldron (V)',
      1,
    );
    expect(removals).toHaveLength(0);
  });

  it('returns an empty array when the request is for 0 quantity', () => {
    const inventory = inv([slot('Empowered Fusing Cauldron (V)', 1)]);
    const removals = removeIngredientAcrossVariants(
      inventory,
      'Empowered Fusing Cauldron (V)',
      0,
    );
    expect(removals).toHaveLength(0);
  });

  it('consumes a higher-tier technique crystal when the matching tier is absent, reproduces issue #9134', () => {
    const inventory = inv([slot('Technique Crystal V (Cloud)', 1)]);
    const removals = removeIngredientAcrossVariants(
      inventory,
      'Technique Crystal I (Cloud)',
      1,
    );
    expect(removals).toHaveLength(1);
    expect(removals[0]).toMatchObject({
      source: 'inventory',
      item: { name: 'Technique Crystal V (Cloud)', stacks: 1 },
    });
  });

  it('prefers the matching tier before dipping into higher-tier crystals', () => {
    const inventory = inv([
      slot('Technique Crystal I (Cloud)', 1),
      slot('Technique Crystal V (Cloud)', 2),
    ]);
    const removals = removeIngredientAcrossVariants(
      inventory,
      'Technique Crystal I (Cloud)',
      2,
    );
    const totals = removals.reduce<Record<string, number>>((acc, r) => {
      acc[r.item.name] = (acc[r.item.name] ?? 0) + r.item.stacks;
      return acc;
    }, {});
    expect(totals).toEqual({
      'Technique Crystal I (Cloud)': 1,
      'Technique Crystal V (Cloud)': 1,
    });
  });
});
