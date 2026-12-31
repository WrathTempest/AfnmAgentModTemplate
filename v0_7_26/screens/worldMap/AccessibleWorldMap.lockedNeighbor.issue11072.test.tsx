// @vitest-environment jsdom
// Regression test for issue #11072: clicking a neighbour that exists in the map network but is not in the unlocked-locations set used to teleport the player to a location the layout effect then re-anchored to the sect.
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';

import { AccessibleWorldMap } from './AccessibleWorldMap';
import { rootReducer } from '../../store';
import { locationMap } from '../../data/locations/locations';
import { nineMountainSectName } from '../../data/locations/locationNames';

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

class StubResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

beforeEach(() => {
  (globalThis as unknown as { ResizeObserver: typeof StubResizeObserver }).ResizeObserver =
    StubResizeObserver;
});

afterEach(() => cleanup());

describe('AccessibleWorldMap neighbor filtering and travel (issues #11072 and #11712)', () => {
  it('filters locked neighbors and delegates travel with the distance to the shared helper', () => {
    const realAnchor = locationMap[nineMountainSectName];
    if (!realAnchor) {
      throw new Error('expected nineMountainSect location to exist for test fixture');
    }
    const unlockedNeighbor = { ...realAnchor, name: 'UnlockedNeighbor' };
    const lockedNeighbor = { ...realAnchor, name: 'LockedNeighbor' };

    const store = configureStore({
      reducer: rootReducer,
      middleware: (getDefault) =>
        getDefault({ serializableCheck: false, immutableCheck: false }),
    });
    const network = {
      [realAnchor.name]: [
        { location: unlockedNeighbor, distance: 3, rawDistance: 3 },
        { location: lockedNeighbor, distance: 2, rawDistance: 2 },
      ],
    };
    const doTravel = vi.fn();
    const travelHelpers = {
      calculateTravelDistance: () => 3,
      doTravel,
    };

    render(
      <Provider store={store}>
        <AccessibleWorldMap
          network={network}
          unlockedLocations={new Set([realAnchor.name, unlockedNeighbor.name])}
          travelHelpers={travelHelpers}
        />
      </Provider>,
    );

    expect(screen.getByText(unlockedNeighbor.name)).toBeDefined();
    expect(screen.queryByText(lockedNeighbor.name)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: new RegExp(unlockedNeighbor.name) }));
    expect(doTravel).toHaveBeenCalledWith(unlockedNeighbor.name, 3);
  });
});
