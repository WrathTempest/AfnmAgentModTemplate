import { getEquippedFlames, flameEquipment } from '../util/equippedFlames';
import type { AppDispatch, RootState } from './index';
import type { ItemDesc } from '../types/item';
import { replaceItemInEquipmentLoadoutsAction } from './equipAction';
import { addItem, removeItem } from './slices/inventorySlice';
import { updatePlayer } from './slices/playerSlice';
import { setFlag } from './slices/gameDataSlice';
import {
  bloomAltarNextUse,
  bloomAltarUnlocked,
  buildBloomImbuedItem,
  bloomCleansingAltarNextUse,
  buildBloomCleansedItem,
} from '../util/bloomAltar';
import { itemsMatch } from '../util/itemMatching';

export const applyBloomAltar =
  (item: ItemDesc, equipped = false, treatment: 'imbue' | 'cleanse' = 'imbue') =>
  (dispatch: AppDispatch, getState: () => RootState): ItemDesc | undefined => {
    const nextUseFlag = treatment === 'cleanse' ? bloomCleansingAltarNextUse : bloomAltarNextUse;
    const state = getState();
    const month = state.calendar.year * 12 + state.calendar.month;
    if (
      !state.gameData.flags[bloomAltarUnlocked] ||
      month < (state.gameData.flags[nextUseFlag] ?? 0)
    )
      return;
    const player = {
      ...state.player.player,
      talismans: [...state.player.player.talismans],
      artefacts: [...state.player.player.artefacts],
    };
    const slots = [
      player.clothing,
      player.cauldron,
      ...getEquippedFlames(player),
      player.mount,
      ...player.talismans,
      ...player.artefacts,
    ];
    const original = equipped
      ? slots.find((slot) => itemsMatch(slot, item))
      : state.inventory.items.find((entry) => entry.stacks > 0 && itemsMatch(entry, item));
    if (!original) return;
    const result =
      treatment === 'cleanse' ? buildBloomCleansedItem(original) : buildBloomImbuedItem(original);
    if (!result) return;
    if (equipped) {
      if (itemsMatch(player.clothing, original)) player.clothing = result;
      else if (itemsMatch(player.cauldron, original)) player.cauldron = result;
      else if (getEquippedFlames(player).includes(original)) {
        Object.assign(player, flameEquipment(getEquippedFlames(player).map((flame) => flame === original ? result : flame)));
      }
      else if (itemsMatch(player.mount, original)) player.mount = result;
      else {
        const talisman = player.talismans.findIndex((slot) => itemsMatch(slot, original));
        if (talisman >= 0) player.talismans[talisman] = result;
        else {
          const artefact = player.artefacts.findIndex((slot) => itemsMatch(slot, original));
          if (artefact < 0) return;
          player.artefacts[artefact] = result;
        }
      }
    } else {
      dispatch(removeItem({ ...original, stacks: 1 }));
      dispatch(addItem({ ...result, stacks: 1 }));
    }
    if (equipped) dispatch(updatePlayer(player));
    dispatch(replaceItemInEquipmentLoadoutsAction({ oldItem: original, newItem: result }));
    dispatch(setFlag({ flag: nextUseFlag, value: month + 12 }));
    return result;
  };
