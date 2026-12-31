import { createAction } from '@reduxjs/toolkit';
import { BreakthroughState } from '../types/breakthrough';
import { PlayerEntity } from '../types/entity';
import { ItemDesc } from '../types/item';
import { CharactersState, InventoryItemState } from '../types/reduxState';

export interface EquipItemPayload {
  /** Item being unequipped, add back to inventory (undefined if slot was empty) */
  addToInventory: InventoryItemState | undefined;
  /** Equipment displaced when removing an item that supplied additional slots. */
  additionalUnequipped?: InventoryItemState[];
  /** Item being equipped, remove from inventory (undefined if clearing slot) */
  removeFromInventory: InventoryItemState | undefined;
  /** Updated player state with new equipment */
  player: PlayerEntity;
  /** Current breakthrough state. When provided alongside `characters`, the
   *  player slice clamps `player.hp` against the new out-of-combat max HP
   *  after the equipment swap. Without these, swapping from armor with a
   *  higher max HP to armor with a lower max HP could leave the player's
   *  current HP above the new max HP (see issue #7352). */
  breakthrough?: BreakthroughState;
  /** Current characters state. The out-of-combat max HP depends on party
   *  composition through `getOutOfCombatMaxHp`. */
  characters?: CharactersState;
}

/** Single action that atomically updates both inventory and player when equipping */
export const equipItemAction = createAction<EquipItemPayload>('shared/equipItem');

export interface ReplaceItemInEquipmentLoadoutsPayload {
  oldItem: ItemDesc;
  newItem: ItemDesc;
}

/** Update saved equipment loadouts when an equipped item is transformed. */
export const replaceItemInEquipmentLoadoutsAction =
  createAction<ReplaceItemInEquipmentLoadoutsPayload>('shared/replaceItemInEquipmentLoadouts');
