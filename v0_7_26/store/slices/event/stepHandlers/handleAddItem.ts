import { RootState } from '../../..';
import { AddItemStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { t } from '../../../../util/translation';
import { getFullItem } from '../../../../util/getFullItem';
import { resolveDropHarmonyAugment } from '../../../../util/harmonyAugment';
import { doAddItem } from '../../inventorySlice';
import { itemMap } from '../../../../data/items/items';
import { techniqueMap } from '../../../../data/techniques/techniques';
import { craftingTechniqueMap } from '../../../../data/crafting/allActions';
import { getCraftingLoadoutLength } from '../../../../util/getCraftingLoadoutLength';
import { modHooksRegistry } from '../../../../mod/modHooks';
import { ItemDesc } from '../../../../types/item';
import { getItemKey } from '../../../../util/itemMatching';
import { materializeAttunementGemDrops } from '../../../../util/attunementGems';

/**
 * Checks if an item is upgradeable by seeing if any other item has
 * upgradedFrom pointing to it. For example, spiritboundGarb is upgradeable
 * because spiritboundGarbII has upgradedFrom: spiritboundGarb.
 */
const isItemUpgradeable = (itemName: string): boolean => {
  for (const item of Object.values(itemMap)) {
    if (item.upgradedFrom?.name === itemName) {
      return true;
    }
  }
  return false;
};

/**
 * Checks if an item is a permanent-bonus pill (e.g. Crystal Pressurized Pill,
 * Power Pill, Pillar Expansion Pill, Vital Refinement pills). These pills grant
 * lifetime stat boosts on consumption and are easy to lose in the inventory
 * among the many other pills, so they are auto-favorited on drop.
 */
const isPermanentBonusPill = (itemName: string): boolean => {
  const item = itemMap[itemName];
  return item?.kind === 'pill' && item.pillKind === 'consumable';
};

export const handleAddItem = (
  state: RootState,
  nextEvent: AddItemStep,
  flags: Record<string, number>,
): boolean => {
  const addItemAmount = evalExpWithCatch(nextEvent.amount, flags, 1);
  let itemToAdd: ItemDesc & { stacks: number } = { ...nextEvent.item, stacks: addItemAmount };

  const hooks = modHooksRegistry.getHooks();
  hooks.onEventDropItem.forEach((interceptor) => {
    const result = interceptor(itemToAdd, nextEvent, flags);
    itemToAdd = { ...result, stacks: result.stacks ?? itemToAdd.stacks };
  });

  let shouldAddItem = true;
  const actualItem = getFullItem(itemToAdd);
  if (itemToAdd.stacks <= 0) {
    shouldAddItem = false;
  } else if (actualItem?.kind === 'trophy') {
    if (
      state.inventory.items.find((e) => e.name === actualItem.name) ||
      state.inventory.storage?.find((e) => e.name === actualItem.name)
    ) {
      shouldAddItem = false;
    }
  }

  if (shouldAddItem) {
    // Resolve the harmony augment once so the "You gain ..." pop-up shows the
    // same quality tier as the inventory tooltip. A dropped item arrives with
    // only `dropQuality`; without this resolution the event reward animation
    // renders the base item with no stars and no "Quality Tier +N" label.
    const augment = resolveDropHarmonyAugment(itemToAdd);
    const resolvedItem: ItemDesc & { stacks: number } = {
      ...itemToAdd,
      harmonyAugment: augment,
      dropQuality: undefined,
    };

    // Auto-learn technique items instead of adding to inventory
    if (actualItem?.kind === 'technique' && actualItem.subKind === 'technique') {
      if (state.player.player.knownTechniques.some((t) => t.name === actualItem.technique)) {
        return true;
      }

      state.player.player = { ...state.player.player };
      state.player.player.knownTechniques = [
        ...state.player.player.knownTechniques,
        {
          name: actualItem.technique,
        },
      ];
      state.gameEvent.textHistory.push({
        text: t('You learn <gold>{technique}</gold>.', {
          technique:
            techniqueMap[actualItem.technique]?.displayName ??
            techniqueMap[actualItem.technique]?.name ??
            actualItem.technique,
        }),
        technique: actualItem.technique,
        sfx: 'Destiny',
      });
    } else if (actualItem?.kind === 'action') {
      // Auto-learn crafting technique scrolls instead of adding them to inventory
      if (state.player.player.craftingTechniques.some((e) => e.technique === actualItem.technique)) {
        return true;
      }

      state.player.player = { ...state.player.player };
      state.player.player.craftingTechniques = [
        ...state.player.player.craftingTechniques,
        { technique: actualItem.technique },
      ];

      if (
        state.player.player.craftingLoadout.length <
        getCraftingLoadoutLength(
          state.player.player.realm,
          state.player.player.socialStats.craftskill,
        )
      ) {
        state.player.player.craftingLoadout = [
          ...state.player.player.craftingLoadout,
          actualItem.technique,
        ];
      }

      state.gameEvent.textHistory.push({
        text: t('You learn <gold>{technique}</gold>.', {
          technique:
            craftingTechniqueMap[actualItem.technique]?.displayName ??
            craftingTechniqueMap[actualItem.technique]?.name ??
            actualItem.technique,
        }),
        technique: actualItem.technique,
        sfx: 'Learn',
      });
    } else if (actualItem?.kind === 'recipe') {
      // Auto-learn recipe items instead of adding to inventory, matching the
      // technique and crafting-action scrolls above. A duplicate recipe
      // reward for a recipe the player already has is silently dropped, see
      // handleAddItem.issue8815.test.ts (issue #8815).
      const existingRecipe = state.inventory.recipes.find((e) => e.name === actualItem.name);
      if (existingRecipe) {
        // Already known, drop this reward silently so it does not enter the
        // inventory and end up sellable at the Market's SELL tab.
        return true;
      } else {
        // Learn the recipe
        state.inventory.recipes = [
          ...state.inventory.recipes,
          {
            name: actualItem.name,
            basicCount: 0,
            perfectCount: 0,
            sublimeCount: 0,
            basicDone: false,
            perfectDone: false,
            sublimeDone: false,
          },
        ];
        state.gameEvent.textHistory.push({
          text: t('You learned <gold>{recipe}</gold>.', {
            recipe:
              itemMap[actualItem.name]?.displayName ??
              itemMap[actualItem.name]?.name ??
              actualItem.name,
          }),
          recipe: actualItem.name,
          sfx: 'Learn',
        });
      }
    } else {
      const drops = materializeAttunementGemDrops(resolvedItem, state.gameData);
      for (const drop of drops) doAddItem(state.inventory, drop);

      // Auto-favorite upgradeable items (e.g. spiritbound garb) and permanent-bonus pills
      // (e.g. Crystal Pressurized Pill) so they stay easy to find in the inventory.
      if (isItemUpgradeable(itemToAdd.name) || isPermanentBonusPill(itemToAdd.name)) {
        const itemKey = getItemKey(resolvedItem);
        if (!state.inventory.favoritedItems?.includes(itemKey)) {
          if (!state.inventory.favoritedItems) {
            state.inventory.favoritedItems = [];
          }
          state.inventory.favoritedItems = [...state.inventory.favoritedItems, itemKey];
        }
      }

      state.gameEvent.textHistory.push({
        text: t('You gain <num>{addItemAmount}</num> <itm>{itemName}</itm>', {
          addItemAmount: resolvedItem.stacks,
          itemName:
            itemMap[resolvedItem.name]?.displayName ??
            itemMap[resolvedItem.name]?.name ??
            resolvedItem.name,
        }),
        sfx: 'TakeItem',
        items: drops,
      });
    }
    return false;
  } else {
    return true;
  }
};
