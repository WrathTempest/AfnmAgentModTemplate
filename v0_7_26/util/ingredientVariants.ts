/**
 * Helpers for matching recipe ingredients against quality-tiered item variants.
 *
 * Many items in the game exist in three tiers: the base name (Normal), a Perfect
 * variant suffixed with `+` directly after the base name, and a Sublime variant
 * suffixed with ` S` (with a leading space). For example, the base
 * `Empowered Fusing Cauldron (V)` has two siblings:
 *   - `Empowered Fusing Cauldron+ (V)` (Perfect)
 *   - `Empowered Fusing Cauldron S (V)` (Sublime)
 *
 * Recipes list the base name as the required ingredient, but the player should
 * be able to satisfy the requirement using any of the three tiers. Otherwise
 * crafting the higher-quality version of an item and then trying to use it as
 * an ingredient in a downstream recipe is silently blocked (issue #8014).
 *
 * The helpers below expose that matching: `getIngredientVariantNames` returns
 * the full set of compatible names, while `countIngredientAcrossVariants` and
 * `removeIngredientAcrossVariants` adapt the existing per-name inventory
 * helpers to also fan out across the variants.
 *
 * Ordering is base first, then Perfect, then Sublime, so that the base still
 * wins whenever it is sufficient (matching the previous behaviour) and the
 * helper is a strict superset of the old single-name lookup.
 */

import { InventoryItemState } from '../types/reduxState';
import { Realm, realmToTier, realms } from '../types/realm';

export interface VariantIngredientInventory {
  items: InventoryItemState[];
  storage: InventoryItemState[];
}

export interface VariantIngredientRemoval {
  source: 'inventory' | 'storage';
  item: {
    name: string;
    stacks: number;
  };
}

const splitName = (itemName: string): { base: string; suffix: string } => {
  // Items in this game name their variants like `Foo+ (V)` and `Foo S (V)`,
  // with a literal space between the base name and the parenthesised realm
  // (or quality) tag. Splitting on ` (` first preserves that separator so the
  // reconstructed variant names match the actual item names in `itemMap`.
  // Fall back to `(` for any name that omits the leading space.
  const spaceParenIndex = itemName.indexOf(' (');
  if (spaceParenIndex >= 0) {
    return { base: itemName.slice(0, spaceParenIndex), suffix: itemName.slice(spaceParenIndex) };
  }
  const parenIndex = itemName.indexOf('(');
  if (parenIndex >= 0) {
    return { base: itemName.slice(0, parenIndex), suffix: itemName.slice(parenIndex) };
  }
  return { base: itemName, suffix: '' };
};

const tierToRealm = Object.fromEntries(
  Object.entries(realmToTier).map(([realm, tier]) => [tier, realm]),
) as Record<string, Realm>;

const crystalRe = /^Technique Crystal ([IVX]+) \(([^)]+)\)$/;

const getHigherTierCrystalNames = (itemName: string): string[] => {
  const match = itemName.match(crystalRe);
  if (!match) return [];
  const startRealm = tierToRealm[match[1]];
  if (!startRealm) return [];
  const startIndex = realms.indexOf(startRealm);
  if (startIndex === -1) return [];

  const higher: string[] = [];
  for (let i = startIndex + 1; i < realms.length; i++) {
    higher.push(`Technique Crystal ${realmToTier[realms[i]]} (${match[2]})`);
  }
  return higher;
};

export const getIngredientVariantNames = (itemName: string): string[] => {
  const { base, suffix } = splitName(itemName);
  return [
    itemName,
    `${base}+${suffix}`,
    `${base} S${suffix}`,
    ...getHigherTierCrystalNames(itemName),
  ];
};

const sumStacks = (inventory: VariantIngredientInventory, name: string): number => {
  const itemStacks = inventory.items.find((i) => i.name === name)?.stacks ?? 0;
  const storageStacks = inventory.storage.find((i) => i.name === name)?.stacks ?? 0;
  return itemStacks + storageStacks;
};

export const countIngredientAcrossVariants = (
  inventory: VariantIngredientInventory,
  itemName: string,
): number => {
  let total = 0;
  for (const variant of getIngredientVariantNames(itemName)) {
    total += sumStacks(inventory, variant);
  }
  return total;
};

// Variant fan-out returning inventory/storage/total separately (issue #11036).
export const countIngredientAcrossVariantsDetailed = (
  inventory: VariantIngredientInventory,
  itemName: string,
): { inventoryCount: number; storageCount: number; totalCount: number } => {
  let inventoryCount = 0;
  let storageCount = 0;
  for (const variant of getIngredientVariantNames(itemName)) {
    inventoryCount += inventory.items.find((i) => i.name === variant)?.stacks ?? 0;
    storageCount += inventory.storage.find((i) => i.name === variant)?.stacks ?? 0;
  }
  return { inventoryCount, storageCount, totalCount: inventoryCount + storageCount };
};

interface RemovalCandidate {
  source: 'inventory' | 'storage';
  name: string;
  available: number;
}

const collectCandidates = (
  inventory: VariantIngredientInventory,
  variantNames: string[],
): RemovalCandidate[] => {
  const candidates: RemovalCandidate[] = [];
  for (const name of variantNames) {
    const item = inventory.items.find((i) => i.name === name);
    if (item && item.stacks > 0) {
      candidates.push({ source: 'inventory', name, available: item.stacks });
    }
    const storage = inventory.storage.find((i) => i.name === name);
    if (storage && storage.stacks > 0) {
      candidates.push({ source: 'storage', name, available: storage.stacks });
    }
  }
  return candidates;
};

export const removeIngredientAcrossVariants = (
  inventory: VariantIngredientInventory,
  itemName: string,
  quantity: number,
): VariantIngredientRemoval[] => {
  if (quantity <= 0) return [];
  const variantNames = getIngredientVariantNames(itemName);
  const candidates = collectCandidates(inventory, variantNames);
  if (candidates.length === 0) return [];

  let remaining = quantity;
  const removals: VariantIngredientRemoval[] = [];

  for (const candidate of candidates) {
    if (remaining <= 0) break;
    const take = Math.min(candidate.available, remaining);
    if (take <= 0) continue;
    removals.push({ source: candidate.source, item: { name: candidate.name, stacks: take } });
    remaining -= take;
  }

  return removals;
};
