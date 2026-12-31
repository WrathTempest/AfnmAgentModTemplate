import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { resonantMeditationRoom } from '../data/house/resonantMeditationRoom';
import { blueprintMap } from '../data/items/blueprints/blueprints';
import { treasureSlips } from '../data/items/tokens/treasureSlips';
import { thirdMountainName } from '../data/locations/locationNames';
import { sectTreasureVault } from '../data/locations/sect/sectTreasureVault';
import { rootReducer } from '../store';
import { addItemBatch } from '../store/slices/inventorySlice';
import { updateBuildingState, updateLocations } from '../store/slices/locationSlice';
import { claimVaultOffering, getReclaimableVaultOfferingId } from './TreasureVaultScreen.claim';

const roomName = resonantMeditationRoom.name;
const blueprint = { name: blueprintMap[roomName].name, stacks: 1 };
const purchased = [roomName];

describe('Resonant Meditation Chamber reclaim', () => {
  it('returns one blueprint and preserves the slip balance and purchase record on a repeat claim', () => {
    const store = configureStore({
      reducer: rootReducer,
      middleware: (defaults) => defaults({ immutableCheck: false, serializableCheck: false }),
    });
    store.dispatch(updateLocations({ ...store.getState().location, current: thirdMountainName }));
    store.dispatch(
      updateBuildingState({
        location: thirdMountainName,
        building: 'vault',
        state: { kind: 'vault', purchased },
      }),
    );
    const slip = { name: treasureSlips.pillarCreation.name, stacks: 1 };
    store.dispatch(addItemBatch([slip]));
    const offering = sectTreasureVault.itemPool.pillarCreation.find(
      (entry) => entry.id === roomName,
    );
    if (!offering) throw new Error('Missing chamber offering');
    expect(store.dispatch(claimVaultOffering(offering, 'pillarCreation')).ok).toBe(true);
    expect(store.dispatch(claimVaultOffering(offering, 'pillarCreation'))).toEqual({
      ok: false,
      reason: 'already_purchased',
    });
    const { inventory, location } = store.getState();
    expect(inventory.items).toContainEqual(expect.objectContaining(blueprint));
    expect(inventory.items).toContainEqual(expect.objectContaining(slip));
    expect(location.locations[thirdMountainName].buildingState.vault).toEqual({
      kind: 'vault',
      purchased,
    });
  });

  it('requires the original purchase and checks storage', () => {
    const { inventory } = rootReducer(undefined, { type: 'init' });
    expect(getReclaimableVaultOfferingId([], inventory, {})).toBeUndefined();
    expect(
      getReclaimableVaultOfferingId(purchased, { ...inventory, storage: [blueprint] }, {}),
    ).toBeUndefined();
  });

  it.each([0, 6])('checks rooms in other houses with %i months left to build', (buildingMonths) => {
    const { inventory } = rootReducer(undefined, { type: 'init' });
    const remoteHouse = {
      buildingState: {
        house: {
          kind: 'house' as const,
          houseData: {
            densityFormation: undefined,
            rooms: [{ name: roomName, buildingMonths }],
          },
        },
      },
      currentMapEventName: undefined,
      currentMapEventDuration: 0,
      mapEventCooldown: {},
    };
    expect(getReclaimableVaultOfferingId(purchased, inventory, { remoteHouse })).toBeUndefined();
  });
});
