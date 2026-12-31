import { getEquippedFlames } from '../../util/equippedFlames';
import { getCorruptionName } from '../../util/itemCorruption';
import { Item } from '../../types/item';
import { RecipeHarmonyType } from '../../types/crafting';
import { items } from '../../data/items/items';
import { getFullItem } from '../../util/getFullItem';
import { upgradeRealmToCost } from './upgradeRealmToCost';
import { getReforgeMaterialCosts } from './getReforgeMaterialCosts';
import { modHooksRegistry } from '../../mod/modHooks';
import type { AppDispatch } from '../../store';
import { PlayerEntity } from '../../types';
import type { BreakthroughState } from '../../types/breakthrough';
import type { CharactersState } from '../../types/reduxState';
import {
  equipArtefact,
  equipCauldron,
  equipClothing,
  equipFlame,
  equipMount,
  equipTalisman,
} from '../../util/equipUtils';
import { getItemKey, itemsMatch } from '../../util/itemMatching';
import { toggleFavoriteItem } from '../../store/slices/inventorySlice';
import { pickDefaultHarmony } from '../../util/harmonyAugment';
import { replaceItemInEquipmentLoadoutsAction } from '../../store/equipAction';

// Map from base item name to its upgraded form, built once at module load.
const upgradeMap: Record<string, Item> = items
  .filter((e) => e.upgradedFrom)
  .reduce(
    (acc, e) => {
      acc[e.upgradedFrom!.name] = e;
      return acc;
    },
    {} as Record<string, Item>,
  );

export function getUpgradeMap(): Record<string, Item> {
  return upgradeMap;
}

/** Build the item that results from upgrading baseItem. Returns null if not upgradeable. */
export function buildUpgradeResultItem(baseItem: Item): Item | null {
  const target = upgradeMap[baseItem.name];
  if (!target) return null;

  const originalQuality = baseItem.harmonyAugment?.quality ?? 0;
  let quality = originalQuality;
  let hiddenPotential = baseItem.hiddenPotential ?? 0;

  if (quality > 0) {
    // Round up when halving so an item at quality 1 stays at quality 1. A
    // quality of 0 would strip the harmony elsewhere and roll a random
    // replacement (issue #8201), so the original choice must be preserved
    // when the player had any stars to begin with.
    const newQuality = Math.ceil(originalQuality / 2);
    if (newQuality !== originalQuality) {
      hiddenPotential += originalQuality - newQuality;
    }
    quality = newQuality;
  }

  const minimum = target.minimumPotential;
  if (minimum) {
    const total = Math.max(minimum, quality + hiddenPotential);
    hiddenPotential = total - quality;
  }

  const result = getFullItem({
    name: target.name,
    enchantment: baseItem.enchantment,
    attunements: baseItem.attunements,
    corruption: getCorruptionName(baseItem.corruption),
    // Upgrade keeps the chosen harmony; only the quality (halved above) changes.
    harmonyAugment: baseItem.harmonyAugment
      ? { type: baseItem.harmonyAugment.type, quality }
      : undefined,
    hiddenPotential,
    stacks: 1,
  });
  return result;
}

/** Build the item that results from reforging (unleashing hidden potential on) baseItem. */
export function buildReforgeResultItem(baseItem: Item): Item {
  const quality = (baseItem.harmonyAugment?.quality ?? 0) + 1;
  // For items without a harmony, reforging still consumes a hidden potential
  // point so we must give the result a harmony too. Without this the upgrades
  // declared in `upgradeHarmonies` (forge/alchemical/inscription/resonance…)
  // would never apply, and the reforge would silently strip a potential star
  // for no stat gain. Pick a default deterministically from the item's
  // supported harmonies so the chosen harmony stays consistent if the player
  // reforges the same item again.
  let harmonyAugment: { type: RecipeHarmonyType; quality: number } | undefined;
  if (baseItem.harmonyAugment) {
    harmonyAugment = { type: baseItem.harmonyAugment.type, quality };
  } else {
    const defaultHarmony = pickDefaultHarmony(baseItem);
    if (defaultHarmony) {
      harmonyAugment = { type: defaultHarmony, quality };
    }
  }
  const result = getFullItem({
    name: baseItem.name,
    enchantment: baseItem.enchantment,
    attunements: baseItem.attunements,
    corruption: getCorruptionName(baseItem.corruption),
    harmonyAugment,
    hiddenPotential:
      baseItem.hiddenPotential !== undefined ? baseItem.hiddenPotential - 1 : undefined,
    stacks: 1,
  });
  return result;
}

/**
 * Build the item that results from retargeting baseItem to a new harmony. Keeps the same item, swaps
 * the augment's harmony type, and halves the quality (banking the lost half into hidden potential,
 * exactly like an upgrade). Returns null if baseItem has no harmony augment to retarget.
 */
export function buildRetargetResultItem(
  baseItem: Item,
  newHarmony: RecipeHarmonyType,
): Item | null {
  if (!baseItem.harmonyAugment) return null;

  const originalQuality = baseItem.harmonyAugment.quality ?? 0;
  let quality = originalQuality;
  let hiddenPotential = baseItem.hiddenPotential ?? 0;

  if (quality > 0) {
    // Round up when halving so retargeting an item at quality 1 keeps it at
    // quality 1. A quality of 0 would strip the harmony elsewhere and roll a
    // random replacement (issue #8201), so the original choice must be
    // preserved when the player had any stars to begin with.
    const newQuality = Math.ceil(originalQuality / 2);
    if (newQuality !== originalQuality) {
      hiddenPotential += originalQuality - newQuality;
    }
    quality = newQuality;
  }

  const result = getFullItem({
    name: baseItem.name,
    enchantment: baseItem.enchantment,
    attunements: baseItem.attunements,
    corruption: getCorruptionName(baseItem.corruption),
    // Retarget keeps the item and quality-halving of an upgrade, but changes the harmony type.
    harmonyAugment: { type: newHarmony, quality },
    hiddenPotential,
    stacks: 1,
  });
  return result;
}

/**
 * Compute the retarget cost items and final result item. The result is the retargeted item (same
 * item, new harmony, halved quality). The cost mirrors a reforge performed at half the item's
 * current quality (getReforgeMaterialCosts scales its materials by that quality's star count).
 */
export function deriveRetargetRequirements(
  baseItem: Item,
  resultItem: Item,
  gameFlags: Record<string, number>,
): { costItems: Item[]; resultItem: Item } {
  const halfQuality = Math.floor((baseItem.harmonyAugment?.quality ?? 0) / 2);
  const costDescs =
    baseItem.realm !== 'any'
      ? getReforgeMaterialCosts(
          {
            ...baseItem,
            harmonyAugment: baseItem.harmonyAugment
              ? { ...baseItem.harmonyAugment, quality: halfQuality }
              : undefined,
          },
          baseItem.realm,
        )
      : [];
  let costItems = costDescs.map((d) => getFullItem({ name: d.name, stacks: d.stacks ?? 1 }));
  let finalResultItem = resultItem;

  modHooksRegistry.getHooks().onDeriveEquipmentReharmonizeRequirement.forEach((interceptor) => {
    const result = interceptor(baseItem, costItems, finalResultItem, gameFlags);
    if (result?.costItems) costItems = result.costItems;
    if (result?.resultItem) finalResultItem = result.resultItem;
  });

  return { costItems, resultItem: finalResultItem };
}

/**
 * Compute the upgrade cost items and final result item, applying onDeriveEquipmentUpgradeRequirement
 * hooks. Returns vanilla values when no hooks are registered.
 * costItems already contains the base costs (no star scaling needed for upgrades).
 */
export function deriveUpgradeRequirements(
  baseItem: Item,
  defaultResultItem: Item,
  gameFlags: Record<string, number>,
): { costItems: Item[]; resultItem: Item } {
  const costDescs = baseItem.realm !== 'any' ? upgradeRealmToCost(baseItem, baseItem.realm) : [];
  let costItems = costDescs.map((d) => getFullItem({ name: d.name, stacks: d.stacks ?? 1 }));
  let resultItem = {
    resultItemName: defaultResultItem.name,
    resultQualityTier: defaultResultItem.harmonyAugment?.quality ?? 0,
    resultHiddenPotential: defaultResultItem.hiddenPotential ?? 0,
    resultEnchantment: defaultResultItem.enchantment
      ? {
          kind: defaultResultItem.enchantment.kind,
          rarity: defaultResultItem.enchantment.rarity,
        }
      : undefined,
  };

  modHooksRegistry.getHooks().onDeriveEquipmentUpgradeRequirement.forEach((interceptor) => {
    const result = interceptor(baseItem, costItems, resultItem, gameFlags);
    if (result?.costItems) costItems = result.costItems;
    if (result?.resultItem) {
      if (result.resultItem.resultItemName)
        resultItem.resultItemName = result.resultItem.resultItemName;
      if (result.resultItem.resultQualityTier !== undefined)
        resultItem.resultQualityTier = result.resultItem.resultQualityTier;
      if (result.resultItem.resultHiddenPotential !== undefined)
        resultItem.resultHiddenPotential = result.resultItem.resultHiddenPotential;
      if (result.resultItem.resultEnchantment !== undefined)
        resultItem.resultEnchantment = result.resultItem.resultEnchantment;
    }
  });

  const finalResultItem = getFullItem({
    name: resultItem.resultItemName,
    enchantment: resultItem.resultEnchantment,
    attunements: baseItem.attunements,
    corruption: getCorruptionName(baseItem.corruption),
    harmonyAugment: baseItem.harmonyAugment
      ? { type: baseItem.harmonyAugment.type, quality: resultItem.resultQualityTier }
      : undefined,
    hiddenPotential: resultItem.resultHiddenPotential,
    stacks: 1,
  });

  return { costItems, resultItem: finalResultItem };
}

/**
 * Compute the reforge cost items and final result item, applying onDeriveEquipmentReforgeRequirement
 * hooks. costItems already contains star-scaling (via getReforgeMaterialCosts).
 */
export function deriveReforgeRequirements(
  baseItem: Item,
  defaultResultItem: Item,
  gameFlags: Record<string, number>,
): { costItems: Item[]; resultItem: Item } {
  const costDescs =
    baseItem.realm !== 'any' ? getReforgeMaterialCosts(baseItem, baseItem.realm) : [];
  let costItems = costDescs.map((d) => getFullItem({ name: d.name, stacks: d.stacks ?? 1 }));
  // Preserve the existing harmony type, or fall back to a default for items
  // that don't have one yet (e.g. the starting "Refined Talisman"). Without
  // this the upgrades declared in `upgradeHarmonies` would still no-op.
  const resultHarmonyType: RecipeHarmonyType | undefined =
    baseItem.harmonyAugment?.type ?? pickDefaultHarmony(baseItem);
  let resultItem = {
    resultItemName: defaultResultItem.name,
    resultQualityTier: (baseItem.harmonyAugment?.quality ?? 0) + 1,
    resultHiddenPotential:
      baseItem.hiddenPotential !== undefined ? baseItem.hiddenPotential - 1 : undefined,
    resultEnchantment: baseItem.enchantment
      ? {
          kind: baseItem.enchantment.kind,
          rarity: baseItem.enchantment.rarity,
        }
      : undefined,
  };

  modHooksRegistry.getHooks().onDeriveEquipmentReforgeRequirement.forEach((interceptor) => {
    const result = interceptor(baseItem, costItems, resultItem, gameFlags);
    if (result?.costItems) costItems = result.costItems;
    if (result?.resultItem) {
      if (result.resultItem.resultItemName)
        resultItem.resultItemName = result.resultItem.resultItemName;
      if (result.resultItem.resultQualityTier !== undefined)
        resultItem.resultQualityTier = result.resultItem.resultQualityTier;
      if (result.resultItem.resultHiddenPotential !== undefined)
        resultItem.resultHiddenPotential = result.resultItem.resultHiddenPotential;
      if (result.resultItem.resultEnchantment !== undefined)
        resultItem.resultEnchantment = result.resultItem.resultEnchantment;
    }
  });

  const finalResultItem = getFullItem({
    name: resultItem.resultItemName,
    enchantment: resultItem.resultEnchantment,
    attunements: baseItem.attunements,
    corruption: getCorruptionName(baseItem.corruption),
    harmonyAugment: resultHarmonyType
      ? { type: resultHarmonyType, quality: resultItem.resultQualityTier }
      : undefined,
    hiddenPotential: resultItem.resultHiddenPotential,
    stacks: 1,
  });
  return { costItems, resultItem: finalResultItem };
}

/** Call onCompleteEquipmentUpgrade hooks for side effects. Result item is not modifiable here. */
export function applyUpgradeCompleteHooks(
  baseItem: Item,
  costItems: Item[],
  resultItem: Item,
  gameFlags: Record<string, number>,
): Item {
  modHooksRegistry.getHooks().onCompleteEquipmentUpgrade.forEach((interceptor) => {
    interceptor(baseItem, costItems, resultItem, gameFlags);
  });
  return resultItem;
}

/** Apply onCompleteEquipmentReforge hooks to determine the final reforged item. */
export function applyReforgeCompleteHooks(
  baseItem: Item,
  costItems: Item[],
  resultItem: Item,
  gameFlags: Record<string, number>,
): Item {
  let finalItem = resultItem;
  modHooksRegistry.getHooks().onCompleteEquipmentReforge.forEach((interceptor) => {
    const result = interceptor(baseItem, costItems, finalItem, gameFlags);
    if (result?.resultItem) finalItem = result.resultItem;
  });
  return finalItem;
}

/** Apply onCompleteEquipmentReharmonize hooks to determine the final item. */
export function applyReharmonizeCompleteHooks(
  baseItem: Item,
  costItems: Item[],
  resultItem: Item,
  gameFlags: Record<string, number>,
): Item {
  let finalItem = resultItem;
  modHooksRegistry.getHooks().onCompleteEquipmentReharmonize.forEach((interceptor) => {
    const result = interceptor(baseItem, costItems, finalItem, gameFlags);
    if (result?.resultItem) finalItem = result.resultItem;
  });
  return finalItem;
}

/**
 * Checks every equipped slot and replaces the first item that exactly matches
 * oldItem (name, quality, enchantment, hidden potential) with newItem. Handles
 * favoriting and returns the number of slots that were replaced (normally 0 or 1,
 * but artefact/talisman arrays could match more).
 * Callers should add/remove from inventory only when this returns 0.
 */
export function replaceEquippedItemInSlots(
  player: PlayerEntity,
  oldItem: Item,
  newItem: Item,
  wasFavorited: boolean,
  dispatch: AppDispatch,
  favoritedItems: string[],
  breakthrough?: BreakthroughState,
  characters?: CharactersState,
): number {
  let replacedCount = 0;
  const nextFavorites = new Set(favoritedItems);

  const tryReplace = (
    slotRef: Parameters<typeof getFullItem>[0] | undefined | null | false,
    equipFn: (item: Item) => void,
  ) => {
    if (!slotRef) return;
    if (!itemsMatch(getFullItem(slotRef), oldItem)) return;
    equipFn(newItem);
    if (wasFavorited) {
      const newKey = getItemKey(newItem);
      if (!nextFavorites.has(newKey)) {
        dispatch(toggleFavoriteItem(newKey));
        nextFavorites.add(newKey);
      }
    }
    replacedCount++;
  };

  tryReplace(player.clothing, (item) =>
    equipClothing(item, player, dispatch, true, breakthrough, characters),
  );
  for (let i = 0; i < player.artefacts.length; i++) {
    tryReplace(player.artefacts[i], (item) =>
      equipArtefact(item, i, player, dispatch, true, breakthrough, characters),
    );
  }
  for (let i = 0; i < player.talismans.length; i++) {
    tryReplace(player.talismans[i], (item) =>
      equipTalisman(item, i, player, dispatch, true, breakthrough, characters),
    );
  }
  tryReplace(player.mount, (item) =>
    equipMount(item, player, dispatch, true, breakthrough, characters),
  );
  tryReplace(player.cauldron, (item) =>
    equipCauldron(item, player, dispatch, true, breakthrough, characters),
  );
  for (const [index, flame] of getEquippedFlames(player).entries()) {
    tryReplace(flame, (item) => equipFlame(item, player, dispatch, true, breakthrough, characters, index));
  }

  if (replacedCount > 0) {
    dispatch(replaceItemInEquipmentLoadoutsAction({ oldItem, newItem }));
  }

  return replacedCount;
}
