import { RootState } from '../../..';
import { itemMap } from '../../../../data/items/items';
import { techniqueMap } from '../../../../data/techniques/techniques';
import { craftingTechniqueMap } from '../../../../data/crafting/allActions';
import { getCraftingLoadoutLength } from '../../../../util/getCraftingLoadoutLength';
import { AddMultipleItemStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { getFullItem } from '../../../../util/getFullItem';
import { resolveDropHarmonyAugment } from '../../../../util/harmonyAugment';
import { t } from '../../../../util/translation';
import type { HistoryItem } from '../../../../types/reduxState';
import { doAddItemBatch } from '../../inventorySlice';
import { modHooksRegistry } from '../../../../mod/modHooks';
import { ItemDesc } from '../../../../types/item';
import { materializeAttunementGemDrops } from '../../../../util/attunementGems';

export const handleAddMultipleItem = (
  state: RootState,
  nextEvent: AddMultipleItemStep,
  flags: Record<string, number>,
): boolean => {
  const addEntry: HistoryItem = {
    text: '',
    sfx: 'TakeItem',
    items: [],
  };
  const itemsToAdd: (ItemDesc & { stacks: number })[] = [];
  const ownedTrophies = new Set([
    ...state.inventory.items,
    ...(state.inventory.storage ?? []),
  ].map((item) => item.name));

  const hooks = modHooksRegistry.getHooks();

  for (const item of nextEvent.items) {
    const addMultipleItemAmount = evalExpWithCatch(item.amount, flags, 1);
    let multipleItemToAdd: ItemDesc & { stacks: number } = {
      ...item.item,
      stacks: addMultipleItemAmount,
    };

    hooks.onEventDropItem.forEach((interceptor) => {
      const result = interceptor(multipleItemToAdd, nextEvent, flags);
      multipleItemToAdd = { ...result, stacks: result.stacks ?? multipleItemToAdd.stacks };
    });

    let shouldAddMultipleItem = true;
    const actualMultipleItem = getFullItem(multipleItemToAdd);
    if (multipleItemToAdd.stacks <= 0) {
      shouldAddMultipleItem = false;
    } else if (actualMultipleItem?.kind === 'trophy') {
      if (ownedTrophies.has(actualMultipleItem.name)) {
        shouldAddMultipleItem = false;
      } else {
        ownedTrophies.add(actualMultipleItem.name);
      }
    }

    if (shouldAddMultipleItem) {
      // Resolve the harmony augment once so the pop-up shows the same quality
      // tier as the inventory tooltip. Mirrors the same fix in handleAddItem
      // (issue #7647).
      const augment = resolveDropHarmonyAugment(multipleItemToAdd);
      const resolvedItem: ItemDesc & { stacks: number } = {
        ...multipleItemToAdd,
        harmonyAugment: augment,
        dropQuality: undefined,
      };
      let addedToInventory = false;
      const drops = materializeAttunementGemDrops(
        resolvedItem,
        state.gameData,
      );
      if (
        actualMultipleItem?.kind === 'technique' &&
        actualMultipleItem.subKind === 'technique'
      ) {
        // Auto-learn technique items instead of adding to inventory
        if (
          state.player.player.knownTechniques.some(
            (known) => known.name === actualMultipleItem.technique,
          )
        ) {
          // Already known - drop this reward silently and skip the add entry
        } else {
          state.player.player = { ...state.player.player };
          state.player.player.knownTechniques = [
            ...state.player.player.knownTechniques,
            { name: actualMultipleItem.technique },
          ];
          state.gameEvent.textHistory.push({
            text: t('You learn <gold>{technique}</gold>.', {
              technique:
                techniqueMap[actualMultipleItem.technique]?.displayName ??
                techniqueMap[actualMultipleItem.technique]?.name ??
                actualMultipleItem.technique,
            }),
            technique: actualMultipleItem.technique,
            sfx: 'Destiny',
          });
        }
      } else if (actualMultipleItem?.kind === 'action') {
        // Auto-learn crafting technique scrolls instead of adding them to inventory
        if (
          state.player.player.craftingTechniques.some(
            (known) => known.technique === actualMultipleItem.technique,
          )
        ) {
          // Already known - drop this reward silently
        } else {
          state.player.player = { ...state.player.player };
          state.player.player.craftingTechniques = [
            ...state.player.player.craftingTechniques,
            { technique: actualMultipleItem.technique },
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
              actualMultipleItem.technique,
            ];
          }

          state.gameEvent.textHistory.push({
            text: t('You learn <gold>{technique}</gold>.', {
              technique:
                craftingTechniqueMap[actualMultipleItem.technique]?.displayName ??
                craftingTechniqueMap[actualMultipleItem.technique]?.name ??
                actualMultipleItem.technique,
            }),
            technique: actualMultipleItem.technique,
            sfx: 'Learn',
          });
        }
      } else if (actualMultipleItem?.kind === 'recipe') {
        // Auto-learn recipe items instead of adding to inventory, matching the
        // technique and crafting-action scrolls above. A duplicate recipe
        // reward for a recipe the player already has is silently dropped, see
        // handleAddMultipleItem.issue8815.test.ts (issue #8815).
        const existingRecipe = state.inventory.recipes.find(
          (recipe) => recipe.name === actualMultipleItem.name,
        );
        if (existingRecipe) {
          // Already known, drop this reward silently and skip the add entry.
        } else {
          state.inventory.recipes = [
            ...state.inventory.recipes,
            {
              name: actualMultipleItem.name,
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
                itemMap[actualMultipleItem.name]?.displayName ??
                itemMap[actualMultipleItem.name]?.name ??
                actualMultipleItem.name,
            }),
            recipe: actualMultipleItem.name,
            sfx: 'Learn',
          });
        }
      } else {
        itemsToAdd.push(...drops);
        addedToInventory = true;
      }
      if (addedToInventory) {
        if (addEntry.text) {
          addEntry.text += '<br/>';
        }
        addEntry.text += t('You gain <num>{amount}</num> <itm>{itemName}</itm>.', {
          amount: resolvedItem.stacks,
          itemName:
            itemMap[resolvedItem.name]?.displayName ??
            itemMap[resolvedItem.name]?.name ??
            resolvedItem.name,
        });
        addEntry.items!.push(...drops);
      }
    }
  }

  if (itemsToAdd.length > 0) {
    doAddItemBatch(state.inventory, itemsToAdd);
  }

  if (addEntry.items!.length > 0) {
    state.gameEvent.textHistory.push(addEntry);
    return false;
  } else {
    return true;
  }
};
