import { getEquippedFlames } from './equippedFlames';
import { getCorruptionName } from './itemCorruption';
import { replaceItemInEquipmentLoadoutsAction } from '../store/equipAction';
import type { AppDispatch, RootState } from '../store';
import { attunementGem, craftingAttunementGem } from '../data/items/attunementGems';
import type { EquipmentAttunement, ItemDesc } from '../types/item';
import type { InventoryItemState } from '../types/reduxState';
import { attunementGemChanged } from '../store/attunementGemAction';
import { getFullItem } from './getFullItem';
import { itemsMatch } from './itemMatching';
import {
  canSocketAttunementGem,
  isSocketEquipmentKind,
  type GemEquipmentSlot,
} from './attunementGems';

const inventoryItem = (item: ItemDesc): InventoryItemState => ({
  name: item.name,
  stacks: 1,
  enchantment: item.enchantment,
  harmonyAugment: item.harmonyAugment,
  hiddenPotential: item.hiddenPotential,
  attunements: item.attunements,
  oncePerFight: item.oncePerFight,
  corruption: getCorruptionName(item.corruption),
});

export const changeAttunementGem =
  (
    target: ItemDesc,
    options: ({ gem: ItemDesc } | { extract: EquipmentAttunement }) & { slot?: GemEquipmentSlot },
  ) =>
  (dispatch: AppDispatch, getState: () => RootState): boolean => {
    const state = getState();
    const slot = options.slot;
    const held = slot
      ? slot.kind === 'artefact'
        ? state.player.player.artefacts[slot.index ?? 0]
        : slot.kind === 'talisman'
          ? state.player.player.talismans[slot.index ?? 0]
          : slot.kind === 'flame'
            ? getEquippedFlames(state.player.player)[slot.index ?? 0]
            : state.player.player[slot.kind]
      : state.inventory.items.find((item) => item.stacks > 0 && itemsMatch(item, target));
    if (!held || !itemsMatch(held, target)) return false;
    const previous = inventoryItem(held);
    let next: InventoryItemState;
    if ('extract' in options) {
      if (!isSocketEquipmentKind(getFullItem(held).kind) || !held.attunements) return false;
      const chosen = options.extract;
      const index = held.attunements.findIndex(
        (entry) =>
          entry.technique === chosen.technique &&
          entry.mastery === chosen.mastery &&
          Boolean(entry.crafting) === Boolean(chosen.crafting),
      );
      if (index < 0) return false;
      const remaining = held.attunements.filter((_, i) => i !== index);
      next = { ...previous, attunements: remaining.length ? remaining : undefined };
      const extracted = {
        name: chosen.crafting ? craftingAttunementGem.name : attunementGem.name,
        stacks: 1,
        attunements: [held.attunements[index]],
      };
      dispatch(attunementGemChanged({ previous, next, extracted, slot }));
    } else {
      const heldGem = state.inventory.items.find(
        (entry) => entry.stacks > 0 && itemsMatch(entry, options.gem),
      );
      if (!heldGem) return false;
      const gem = getFullItem(heldGem);
      if (!canSocketAttunementGem(getFullItem(held), gem)) return false;
      next = { ...previous, attunements: gem.attunements };
      dispatch(attunementGemChanged({ previous, next, consumed: inventoryItem(heldGem), slot }));
    }
    dispatch(replaceItemInEquipmentLoadoutsAction({ oldItem: previous, newItem: next }));
    return true;
  };
