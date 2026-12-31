import { describe, expect, it } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { itemMap } from '../../../data/items/items';
import { locationMap } from '../../../data/locations/locations';
import { ASPECT_MAX } from '../../../data/life/manifestationAspects';
import { rootReducer, type RootState } from '../..';
import type { ManifestationState } from '../../../types/breakthrough';
import { updateBreakthrough } from '../breakthroughSlice';
import { changeCurrentLocation } from '../locationSlice';
import { getEligibleCreativityGiftEvent } from './creativityGift';

const itemName = Object.keys(itemMap)[0];

const manifestation = (cooldown = 0): ManifestationState =>
  ({
    name: 'Test Manifestation',
    creativity: ASPECT_MAX,
    creativityGiftCooldown: cooldown,
    recentConsumption: [{ item: itemName, count: 1 }],
  }) as ManifestationState;

const stateWith = (m: ManifestationState): RootState =>
  ({
    breakthrough: { lifeFlourishing: { manifestation: m } },
  }) as RootState;

const selectEvent = (state: RootState) =>
  getEligibleCreativityGiftEvent()(
    () => undefined,
    () => state,
    undefined,
  );

describe('manifestation creativity gift event pool', () => {
  it('does not interject an event while changing location', () => {
    const store = configureStore({
      reducer: rootReducer,
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
    });
    store.dispatch(
      updateBreakthrough({
        ...store.getState().breakthrough,
        lifeFlourishing: {
          manifestation: manifestation(),
        } as RootState['breakthrough']['lifeFlourishing'],
      }),
    );

    store.dispatch(changeCurrentLocation(Object.keys(locationMap)[0]));

    expect(store.getState().gameEvent.gameEvent).toBeUndefined();
  });

  it('adds an eligible gift to the normal location-event ballot', () => {
    const event = selectEvent(stateWith(manifestation()));

    expect(event?.source).toBe('manifestationCreativityGift');
    expect(event?.event.some((step) => step.kind === 'addMultipleItem')).toBe(true);
  });

  it('does not add the gift while its cooldown is active', () => {
    expect(selectEvent(stateWith(manifestation(1)))).toBeUndefined();
  });
});
