import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';

import { rootReducer } from '../../store';
import {
  makeCreateEventButton,
  makeEventButtonsBuilder,
} from './locationEventButtons';
import { lowerYanshiYunIsland } from '../../data/locations/pillarCreation/lowerYanshiYunIsland';
import { itemMap } from '../../data/items/items';
import type { PlayerEntity } from '../../types/entity';
import type { InventoryItemState } from '../../types/reduxState';
import type { RootState } from '../../store';

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

const player = { forename: 'Test', surname: 'Player' } as unknown as PlayerEntity;

const heldItem = (name: string): InventoryItemState => ({ name, stacks: 1 });

const buildManyNonMapItems = (count: number, prefix: string): InventoryItemState[] => {
  const items: InventoryItemState[] = [];
  for (let i = 0; i < count; i++) {
    items.push(heldItem(`${prefix}_${i}`));
  }
  return items;
};

const localMapName = 'Scout Map (V)';

describe('locationEventButtons - inventory deep-clone on location dialog re-render (issue #10766)', () => {
  let store: ReturnType<typeof makeStore>;
  let cloneDeepSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    store = makeStore();
    cloneDeepSpy = vi.spyOn(require('lodash'), 'cloneDeep');
  });

  afterEach(() => {
    cloneDeepSpy.mockRestore();
  });

  it('does not deep-clone non-local-map inventory items while filtering for the current location realm', () => {
    expect(lowerYanshiYunIsland.realm).toBe('pillarCreation');
    expect(lowerYanshiYunIsland.enemies?.length ?? 0).toBeGreaterThan(0);

    const heldScoutMap = heldItem(localMapName);
    const expectedMap = itemMap[localMapName];
    expect(expectedMap).toBeDefined();
    expect(expectedMap.kind).toBe('local_map');
    expect(expectedMap.realm).toBe('pillarCreation');

    const fillerItems = buildManyNonMapItems(200, 'FillerItem');
    const inventory: RootState['inventory'] = {
      ...store.getState().inventory,
      items: [...fillerItems, heldScoutMap],
    } as RootState['inventory'];

    const createEventButton = makeCreateEventButton({
      selected: lowerYanshiYunIsland,
      daysRemainingInMonth: 30,
      dispatch: store.dispatch,
      doTravel: () => {},
    });

    const buildEventButtons = makeEventButtonsBuilder({
      player,
      flags: store.getState().gameData.flags,
      dispatch: store.dispatch,
      playSfx: () => {},
      questsWithSteps: [],
      getLocationQuests: () => [],
      getLocationCalendarEvents: () => [],
      getMissionHallQuests: () => [],
      inventory,
      calculateEventTravelDistance: () => 1,
      calculateTravelDistance: () => 1,
      createEventButton,
    });

    cloneDeepSpy.mockClear();
    const baselineClones = cloneDeepSpy.mock.calls.length;

    buildEventButtons(lowerYanshiYunIsland, {} as never, true);

    const clonesAfter = cloneDeepSpy.mock.calls.length - baselineClones;

    expect(clonesAfter).toBeLessThan(fillerItems.length);
  });
});
