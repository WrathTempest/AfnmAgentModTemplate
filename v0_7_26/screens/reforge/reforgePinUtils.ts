import type { Item } from '../../types/item';
import type { PinnedReforgeItem } from '../../types/reduxState';
import type { RecipeHarmonyType } from '../../types/crafting';

/** Minimal shape needed to match a pinned reforge item against an owned/equipped item. */
export interface ReforgePinCandidate {
  name: string;
  harmonyAugment?: { type: RecipeHarmonyType; quality: number };
  enchantment?: { kind?: string; rarity?: string };
  hiddenPotential?: number;
}

/**
 * Whether a pinned reforge/upgrade should render a row in the Recipes "Reforge /
 * Upgrade" tab. Upgrade pins only make sense while their item still has an
 * upgrade target. Reforge and retarget pins are always shown so the player can
 * always remove them: previously a reforge pin was hidden once its referenced
 * item had no reforgeable match left (e.g. the item was reforged to its final
 * star), which left the pin as an unremovable ghost that still highlighted its
 * materials in shops.
 */
export const shouldShowPinnedUpgradeRow = (
  pin: PinnedReforgeItem,
  upgradeMap: Record<string, unknown>,
): boolean => (pin.mode === 'upgrade' ? Boolean(upgradeMap[pin.itemName]) : true);

/**
 * Whether a pin should be auto-removed because its item has been taken to the
 * max and can no longer be reforged/upgraded. An upgrade pin is obsolete once its
 * item has no upgrade target left. A reforge pin is obsolete once an owned or
 * equipped copy at (or above) the pinned quality exists with no hidden potential
 * remaining to reforge. Pins with no matching owned item are left alone so a
 * player can still pin ahead of crafting the item.
 */
export const isPinnedReforgeItemObsolete = (
  pin: PinnedReforgeItem,
  candidates: (ReforgePinCandidate | null | undefined)[],
  upgradeMap: Record<string, unknown>,
): boolean => {
  if (pin.mode === 'upgrade') {
    return !upgradeMap[pin.itemName];
  }
  return candidates.some(
    (candidate) =>
      candidate != null &&
      candidate.name === pin.itemName &&
      candidate.harmonyAugment?.type === pin.harmony &&
      candidate.enchantment?.kind === pin.enchantmentKind &&
      candidate.enchantment?.rarity === pin.enchantmentRarity &&
      (candidate.harmonyAugment?.quality ?? 0) >= pin.quality &&
      (candidate.hiddenPotential ?? 0) <= 0,
  );
};

export const makePinnedReforgeItem = (
  item: Item,
  mode: 'upgrade' | 'reforge' | 'retarget',
): PinnedReforgeItem => ({
  itemName: item.name,
  quality: item.harmonyAugment?.quality ?? 0,
  harmony: item.harmonyAugment?.type,
  enchantmentKind: item.enchantment?.kind,
  enchantmentRarity: item.enchantment?.rarity,
  mode,
});

export const isPinnedItem = (
  pinnedItems: PinnedReforgeItem[],
  item: Item,
  mode: 'upgrade' | 'reforge' | 'retarget',
): boolean =>
  pinnedItems.some(
    (e) =>
      e.itemName === item.name &&
      e.quality === (item.harmonyAugment?.quality ?? 0) &&
      e.harmony === item.harmonyAugment?.type &&
      e.enchantmentKind === item.enchantment?.kind &&
      e.enchantmentRarity === item.enchantment?.rarity &&
      e.mode === mode,
  );
