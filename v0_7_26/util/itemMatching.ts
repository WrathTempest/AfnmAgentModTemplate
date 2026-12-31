import { getCorruptionName, innateItemCorruptions } from './itemCorruption';
import { Item, ItemDesc } from '../types/item';
import { InventoryItemState } from '../types/reduxState';
import { getAttunementKey } from './attunements';

/** Minimal interface for items that can be used as a key. */
type ItemKeyable = ItemDesc | InventoryItemState | Item;

const corruptionIdentity = (item: ItemKeyable): string | null | undefined => {
  const name = getCorruptionName(item.corruption);
  if (name === null) return innateItemCorruptions.has(item.name) ? null : undefined;
  return name === innateItemCorruptions.get(item.name) ? undefined : name;
};

/**
 * Checks if two items match exactly based on all identifying properties:
 * name, enchantment kind, enchantment rarity, quality tier, and hidden potential.
 */
export const itemsMatch = (
  a: ItemDesc | InventoryItemState | null | undefined,
  b: ItemDesc | InventoryItemState | null | undefined,
): boolean =>
  a != null &&
  b != null &&
  a.name === b.name &&
  corruptionIdentity(a) === corruptionIdentity(b) &&
  getAttunementKey(a.attunements) === getAttunementKey(b.attunements) &&
  a.enchantment?.kind === b.enchantment?.kind &&
  a.enchantment?.rarity === b.enchantment?.rarity &&
  a.harmonyAugment?.type === b.harmonyAugment?.type &&
  (a.harmonyAugment?.quality ?? 0) === (b.harmonyAugment?.quality ?? 0) &&
  ((a as InventoryItemState).hiddenPotential ?? (a as ItemDesc).hiddenPotential ?? 0) ===
    ((b as InventoryItemState).hiddenPotential ?? (b as ItemDesc).hiddenPotential ?? 0);

/** Garden devices have identical effects across harmony types at the same
 * quality, so garden placement and storage matching deliberately ignore the
 * harmony type while retaining quality and the other item identity fields. */
export const gardenDevicesMatch = (
  a: ItemDesc | InventoryItemState | null | undefined,
  b: ItemDesc | InventoryItemState | null | undefined,
): boolean =>
  a != null &&
  b != null &&
  a.name === b.name &&
  corruptionIdentity(a) === corruptionIdentity(b) &&
  a.enchantment?.kind === b.enchantment?.kind &&
  a.enchantment?.rarity === b.enchantment?.rarity &&
  (a.harmonyAugment?.quality ?? 0) === (b.harmonyAugment?.quality ?? 0) &&
  ((a as InventoryItemState).hiddenPotential ?? (a as ItemDesc).hiddenPotential ?? 0) ===
    ((b as InventoryItemState).hiddenPotential ?? (b as ItemDesc).hiddenPotential ?? 0);

/** Matching key for garden devices with harmony type omitted but quality kept. */
export const getGardenDeviceItemKey = (item: ItemDesc | InventoryItemState): string =>
  item.name +
  (corruptionIdentity(item) !== undefined ? `|corruption:${corruptionIdentity(item)}|` : '') +
  (item.enchantment?.kind ?? '') +
  (item.enchantment?.rarity ?? '') +
  (item.harmonyAugment?.quality ?? 0) +
  ((item as InventoryItemState).hiddenPotential ?? (item as ItemDesc).hiddenPotential ?? 0);

/**
 * Generates a unique key string for an item based on all identifying properties.
 * Useful for Map keys and quick comparisons.
 */
export const getItemKey = (item: ItemKeyable): string =>
  item.name +
  (corruptionIdentity(item) !== undefined ? `|corruption:${corruptionIdentity(item)}|` : '') +
  (item.enchantment?.kind ?? '') +
  (item.enchantment?.rarity ?? '') +
  (item.harmonyAugment?.type ?? '') +
  (item.harmonyAugment?.quality ?? 0) +
  ((item as InventoryItemState).hiddenPotential ?? (item as ItemDesc).hiddenPotential ?? 0) +
  getAttunementKey(item.attunements);

/**
 * Returns an item's effective corruption, including its innate corruption when
 * older or compact inventory descriptors omit the default value.
 */
export const getItemCorruptionName = (item: ItemKeyable): string | null | undefined => {
  if (item.corruption !== undefined) return getCorruptionName(item.corruption);
  return innateItemCorruptions.get(item.name);
};

/** Matches the item properties used by event item requirements. */
export const matchesItemDescription = (
  item: ItemDesc | InventoryItemState,
  description: ItemDesc,
): boolean =>
  item.name === description.name &&
  (description.corruption === undefined ||
    getItemCorruptionName(item) === getItemCorruptionName(description)) &&
  (!description.enchantment || item.enchantment?.kind === description.enchantment.kind);

/** Counts all inventory stacks that satisfy an event item requirement. */
export const countMatchingItemStacks = (
  inventory: readonly InventoryItemState[],
  description: ItemDesc,
): number =>
  inventory.reduce(
    (total, item) => total + (matchesItemDescription(item, description) ? item.stacks : 0),
    0,
  );

/**
 * Finds an item in inventory that exactly matches the desired item and has stacks > 0.
 */
export const findMatchingItem = (
  desiredItem: ItemDesc,
  inventory: InventoryItemState[],
): InventoryItemState | undefined =>
  inventory.find((item) => item.stacks > 0 && itemsMatch(item, desiredItem));
