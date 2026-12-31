/**
 * Regression test for issue #8784:
 *   "Not getting Discharging Refinement Chamber buff when crafting in
 *    Gambler's Courtyard"
 *
 * The Rogue Trade Hub's Gambler's Courtyard comes pre-built with the
 * "Incense Filled Crafting Chamber" as its fixed crafting room
 * (src/data/locations/pillarCreation/rogueTradeHub.ts). The player can
 * also build a crafting room like the "Discharging Refinement Chamber"
 * (src/data/house/craftControlRoom.ts) into one of the house's free slots.
 * Clicking "Enter" on the built room was supposed to send the player
 * straight to the recipe screen with that built room's buffs.
 *
 * What actually happened: RecipeScreen's room-pick block walked
 * `houseDef.fixedRooms` first and broke on the first `kind: 'crafting'`,
 * so the fixed Incense chamber's "Tainted Refinement" buff always won.
 * The player's built room was unreachable from inside the house. The fix
 * threads `{ source, index }` of the explicitly-entered room through
 * `pickCraftingRoom`'s new `activeCraftingRoom` argument, so the entry
 * branch runs before the legacy fallback. This test pins every branch so
 * the priority order can't silently regress again.
 */

import { describe, expect, it } from 'vitest';
import { pickCraftingRoom } from './pickCraftingRoom';
import type { HouseBuilding, HouseBuildingState } from '../types/location';
import { craftControlRoomMap } from '../data/house/craftControlRoom';
import type { CraftingRoom } from '../types/house';

// Minimal stand-in for the "Incense Filled Crafting Chamber" fixed room
// in the Gambler's Courtyard house definition. We only need a recognisable
// buff so the assertions can tell which room won.
const incenseFixedRoom: CraftingRoom = {
  kind: 'crafting',
  name: 'Incense Filled Crafting Chamber',
  description: '',
  realm: 'pillarCreation',
  rarity: 'qitouched',
  icon: undefined as unknown as CraftingRoom['icon'],
  buildMonths: 0,
  buffs: [{ name: 'Tainted Refinement' } as unknown as CraftingRoom['buffs'][number]],
  moneyCost: 150,
};

const dischargingBuiltRoom = craftControlRoomMap.pillarCreation;
const dischargingBuffName = dischargingBuiltRoom.buffs[0].name;

const baseHouseDef = {
  name: "Gambler's Courtyard",
  description: '',
  background: '',
  screenEffect: 'forge' as const,
  transportSeal: undefined as unknown as HouseBuilding['houseDef']['transportSeal'],
  qiDensity: 0,
  fixedRooms: [incenseFixedRoom],
  freeRooms: '5',
};

const houseBuilding: HouseBuilding = {
  kind: 'house',
  houseDef: baseHouseDef,
  unlockCondition: '1',
};

// State for a house where slot 0 has a fully-built (months <= 0)
// Discharging Refinement Chamber. Mirrors how EmptyRoomDialog slots a
// room into `houseData.rooms[i]`.
const builtDischargingState: HouseBuildingState = {
  kind: 'house',
  houseData: {
    densityFormation: undefined,
    rooms: [
      {
        name: dischargingBuiltRoom.name,
        buildingMonths: 0,
      },
    ],
  },
};

// State where the player is still mid-build (slots still counting down)
// so the fallback "first completed built room" rule should skip the slot.
const buildingDischargingState: HouseBuildingState = {
  kind: 'house',
  houseData: {
    densityFormation: undefined,
    rooms: [
      {
        name: dischargingBuiltRoom.name,
        buildingMonths: 3,
      },
    ],
  },
};

const emptyHouseState: HouseBuildingState = {
  kind: 'house',
  houseData: {
    densityFormation: undefined,
    rooms: [],
  },
};

describe('pickCraftingRoom (issue #8784)', () => {
  it('returns undefined when not inside a house', () => {
    expect(
      pickCraftingRoom(false, houseBuilding, builtDischargingState, undefined),
    ).toBeUndefined();
  });

  it('returns undefined when houseBuilding or houseState is missing', () => {
    expect(pickCraftingRoom(true, undefined, builtDischargingState, undefined)).toBeUndefined();
    expect(pickCraftingRoom(true, houseBuilding, undefined, undefined)).toBeUndefined();
  });

  it('with no active selection, returns the fixed crafting room when one exists', () => {
    const picked = pickCraftingRoom(true, houseBuilding, builtDischargingState, undefined);
    expect(picked).toBe(incenseFixedRoom);
    expect(picked?.name).toBe('Incense Filled Crafting Chamber');
  });

  it('falls back to the first completed built crafting room when the house has no fixed crafting room', () => {
    const houseWithoutFixedCrafting: HouseBuilding = {
      ...houseBuilding,
      houseDef: {
        ...baseHouseDef,
        fixedRooms: [
          {
            ...incenseFixedRoom,
            kind: 'healer',
            name: 'Healer Room',
          },
        ],
      },
    };

    const picked = pickCraftingRoom(
      true,
      houseWithoutFixedCrafting,
      builtDischargingState,
      undefined,
    );
    expect(picked).toBe(dischargingBuiltRoom);
    expect(picked?.buffs[0].name).toBe(dischargingBuffName);
  });

  it('skips a built room that is still being constructed', () => {
    // Confirm that the legacy fallback ignores rooms whose buildingMonths
    // haven't ticked down to 0 yet. Otherwise an unfinished room would
    // be reported as the active one.
    const houseWithoutFixedCrafting: HouseBuilding = {
      ...houseBuilding,
      houseDef: {
        ...baseHouseDef,
        fixedRooms: [],
      },
    };

    expect(
      pickCraftingRoom(
        true,
        houseWithoutFixedCrafting,
        buildingDischargingState,
        undefined,
      ),
    ).toBeUndefined();
  });

  it('returns undefined when no crafting room of any kind is available', () => {
    const houseWithoutFixedCrafting: HouseBuilding = {
      ...houseBuilding,
      houseDef: {
        ...baseHouseDef,
        fixedRooms: [],
      },
    };

    expect(
      pickCraftingRoom(true, houseWithoutFixedCrafting, emptyHouseState, undefined),
    ).toBeUndefined();
  });

  it('uses the player-built room when Enter was clicked on it, ignoring the fixed Incense room (issue #8784 reproduction)', () => {
    // Bug repro: enter the built Discharging chamber while the house still
    // has the fixed Incense chamber. The bug returned the Incense room.
    // The fix returns the entered room.
    const picked = pickCraftingRoom(true, houseBuilding, builtDischargingState, {
      source: 'free',
      index: 0,
    });
    expect(picked).toBe(dischargingBuiltRoom);
    expect(picked?.name).not.toBe('Incense Filled Crafting Chamber');
    expect(picked?.buffs[0].name).toBe(dischargingBuffName);
  });

  it('uses the fixed room when Enter was clicked on a fixed room, even if a built crafting room also exists', () => {
    // Counter-check: the helper doesn't blindly prefer built rooms. A
    // player who explicitly clicks the Incense chamber's Enter button
    // should still receive its buffs.
    const picked = pickCraftingRoom(true, houseBuilding, builtDischargingState, {
      source: 'fixed',
      index: 0,
    });
    expect(picked).toBe(incenseFixedRoom);
    expect(picked?.name).toBe('Incense Filled Crafting Chamber');
  });

  it('ignores an activeCraftingRoom pointing at an unfinished built room and falls through to the fixed room', () => {
    // The player clicked "Enter" on a slot still under construction. We
    // shouldn't pretend the room is active. Fall through to the fixed
    // room instead.
    const picked = pickCraftingRoom(true, houseBuilding, buildingDischargingState, {
      source: 'free',
      index: 0,
    });
    expect(picked).toBe(incenseFixedRoom);
  });

  it('falls back to the legacy scan when activeCraftingRoom points at an out-of-range index', () => {
    // Defensive: a stale Redux value (for example from an older save)
    // must not throw. Both source variants fall through to the fixed
    // room scan in that case, because the current house still has a
    // fixed crafting room and a non-empty built-rooms array.
    const pickedTooHighFixed = pickCraftingRoom(true, houseBuilding, builtDischargingState, {
      source: 'fixed',
      index: 99,
    });
    expect(pickedTooHighFixed).toBe(incenseFixedRoom);

    const pickedTooHighFree = pickCraftingRoom(true, houseBuilding, builtDischargingState, {
      source: 'free',
      index: 99,
    });
    expect(pickedTooHighFree).toBe(incenseFixedRoom);
  });
});
