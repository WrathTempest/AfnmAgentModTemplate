import { CraftingRoom } from '../types/house';
import { HouseBuilding, HouseBuildingState } from '../types/location';
import { roomMap } from '../data/house/rooms';

/**
 * Identifies which crafting room the player entered from the house room
 * dialog. Cleared (or not set) when the recipe screen is opened from outside
 * a house room, in which case the helper falls back to the house-defined
 * crafting room.
 *
 * The two `source` variants mirror the two room arrays the house exposes:
 *   - `'fixed'` indexes `houseBuilding.houseDef.fixedRooms` (pre-built rooms).
 *   - `'free'`  indexes `houseState.houseData.rooms` (player-built rooms in
 *                the house's free slots).
 *
 * Index is the position inside the corresponding room array, exactly as
 * `CultivationChamber.getButtonDefs` populates `selectedRoom.{index}`.
 */
export interface ActiveCraftingRoom {
  source: 'fixed' | 'free';
  index: number;
}

/**
 * Pick the crafting room whose buffs should apply when entering the recipe
 * screen. Priority order:
 *   1. The room the player explicitly entered via the room dialog, carried in
 *      via `activeCraftingRoom`. This is the only way a house can have more
 *      than one crafting room (a fixed default plus the player's built rooms)
 *      and still match what the player picked.
 *   2. The first `kind: 'crafting'` entry in `houseDef.fixedRooms`. Used when
 *      the player navigates straight into the recipe screen without entering
 *      a specific room from the house UI.
 *   3. The first completed built crafting room in `houseData.rooms`.
 *
 * Returns `undefined` when not inside a house, or when the house / its
 * building state cannot be resolved.
 */
export const pickCraftingRoom = (
  inHouse: boolean,
  houseBuilding: HouseBuilding | undefined,
  houseState: HouseBuildingState | undefined,
  activeCraftingRoom: ActiveCraftingRoom | undefined,
): CraftingRoom | undefined => {
  if (!inHouse || !houseBuilding || !houseState) {
    return undefined;
  }

  if (activeCraftingRoom) {
    if (activeCraftingRoom.source === 'fixed') {
      const fixed = houseBuilding.houseDef.fixedRooms[activeCraftingRoom.index];
      if (fixed?.kind === 'crafting') {
        return fixed;
      }
    } else {
      const roomDef = houseState.houseData.rooms[activeCraftingRoom.index];
      if (roomDef && roomDef.buildingMonths <= 0) {
        const actual = roomMap[roomDef.name];
        if (actual?.kind === 'crafting') {
          return actual;
        }
      }
    }
  }

  for (const fixed of houseBuilding.houseDef.fixedRooms) {
    if (fixed.kind === 'crafting') {
      return fixed;
    }
  }

  for (const free of houseState.houseData.rooms) {
    if (free && free.buildingMonths <= 0) {
      const actual = roomMap[free.name];
      if (actual?.kind === 'crafting') {
        return actual;
      }
    }
  }

  return undefined;
};
