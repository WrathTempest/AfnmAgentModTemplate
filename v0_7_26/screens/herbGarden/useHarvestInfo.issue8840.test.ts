// @vitest-environment jsdom
/**
 * Regression test for issue #8840:
 *   "the pearlrose trophy isnt granted despite having more than 16 pearlroses
 *    to harvest at the same time and not yet having earned the trophy"
 *
 * The True Aurum trophy description reads "Harvest 16 Pearl Roses at the same
 * time" and the actual item grants when the player has sixteen pearl roses
 * ready in a single harvest. Pearl Rose crops have a base yield of 1, but
 * yield-boosting devices multiply the per-tile yield. The harvest summary
 * used to count pearl rose TILES for the trophy threshold rather than the
 * number of pearl roses that would actually drop, so a player with fewer than
 * 16 tiles but more than 16 actual pearl roses (e.g. 8 tiles under a 2x yield
 * device, yielding 16 pearl roses) saw the trophy silently skip. This test
 * exercises the preview path so future regressions of the same shape are
 * caught.
 */
import React, { createElement } from 'react';
import { describe, expect, it, afterEach } from 'vitest';
import { cleanup, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { useHarvestInfo } from './useHarvestInfo';
import { trueAurum } from '../../data/items/trophies/trueAurum';
import type { LocationHerbFieldState } from '../../types/reduxState';
import type { InventoryState } from '../../types/reduxState';

type CropGrid = NonNullable<LocationHerbFieldState['cropGrid']>;

const pearlRoseRef = {
  itemName: 'Pearl Rose',
  realm: 'meridianOpening' as const,
};

const makePearlRoseTile = (
  x: number,
  y: number,
  growthDays: number,
  yieldBoost = 0,
): CropGrid[number] => ({
  x,
  y,
  crop: {
    cropRef: pearlRoseRef,
    growthDays,
    infusionCount: 0,
    isValid: true,
    yieldBoost,
  },
});

const makeInventoryState = (): InventoryState => ({
  items: [],
  storage: [],
  recipes: [],
  money: 0,
  favour: 0,
  favoritedItems: [],
  favoritedSellItems: [],
});

const makeHerbFieldState = (cropGrid: CropGrid): LocationHerbFieldState => ({
  cropGrid,
});

const makeStore = (herbField: LocationHerbFieldState) =>
  configureStore({
    reducer: {
      herbField: () => ({ locations: { test: herbField } }),
      inventory: () => makeInventoryState(),
    },
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

const wrapperFor = (store: ReturnType<typeof makeStore>) =>
  function Wrapper({ children }: { children: React.ReactNode }) {
    return createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      children,
    );
  };

afterEach(cleanup);

describe('useHarvestInfo pearl rose trophy counting (issue #8840)', () => {
  it('grants the True Aurum trophy when yield-boosted tiles produce 16+ pearl roses', () => {
    // 8 fully grown Pearl Rose tiles, each under a 2x yield device.
    // Base yield is 1, so totalYield per tile = 1 * (1 + 1) = 2,
    // and 8 * 2 = 16 pearl roses harvested at once. The trophy MUST appear.
    const tiles = Array.from({ length: 8 }, (_, i) =>
      makePearlRoseTile(i, 0, 80, 1),
    );
    const herbField = makeHerbFieldState(tiles);
    const store = makeStore(herbField);

    const { result } = renderHook(
      () => useHarvestInfo(herbField),
      { wrapper: wrapperFor(store) },
    );

    const { currentHarvest } = result.current.getHarvestInfo();

    const hasTrophy = currentHarvest.some((entry) => entry.item === trueAurum.name);
    expect(hasTrophy).toBe(true);
  });

  it('does NOT grant the trophy when fewer than 16 pearl roses would drop', () => {
    // 5 fully grown Pearl Rose tiles under a 2x yield device => 10 pearl
    // roses. That is below the threshold; the trophy must NOT appear.
    const tiles = Array.from({ length: 5 }, (_, i) =>
      makePearlRoseTile(i, 0, 80, 1),
    );
    const herbField = makeHerbFieldState(tiles);
    const store = makeStore(herbField);

    const { result } = renderHook(
      () => useHarvestInfo(herbField),
      { wrapper: wrapperFor(store) },
    );

    const { currentHarvest } = result.current.getHarvestInfo();

    const hasTrophy = currentHarvest.some((entry) => entry.item === trueAurum.name);
    expect(hasTrophy).toBe(false);
  });

  it('grants the trophy for 16 plain (un-boosted) pearl rose tiles', () => {
    // 16 fully grown Pearl Rose tiles, no yield boost. Each drops 1 pearl
    // rose => 16 pearl roses. Trophy MUST appear.
    const tiles = Array.from({ length: 16 }, (_, i) =>
      makePearlRoseTile(i, 0, 80, 0),
    );
    const herbField = makeHerbFieldState(tiles);
    const store = makeStore(herbField);

    const { result } = renderHook(
      () => useHarvestInfo(herbField),
      { wrapper: wrapperFor(store) },
    );

    const { currentHarvest } = result.current.getHarvestInfo();

    const hasTrophy = currentHarvest.some((entry) => entry.item === trueAurum.name);
    expect(hasTrophy).toBe(true);
  });

  it('puts the trophy in the future preview when only growing tiles will reach 16 pearl roses', () => {
    // 8 growing pearl roses under a 2x yield device (none ready yet).
    // Once they mature the player will have 16 pearl roses ready at once,
    // so the trophy should appear in the future preview, not the current one.
    const tiles = Array.from({ length: 8 }, (_, i) =>
      makePearlRoseTile(i, 0, 0, 1),
    );
    const herbField = makeHerbFieldState(tiles);
    const store = makeStore(herbField);

    const { result } = renderHook(
      () => useHarvestInfo(herbField),
      { wrapper: wrapperFor(store) },
    );

    const { currentHarvest, futureHarvest } = result.current.getHarvestInfo();

    const inCurrent = currentHarvest.some((entry) => entry.item === trueAurum.name);
    const inFuture = futureHarvest.some((entry) => entry.item === trueAurum.name);
    expect(inCurrent).toBe(false);
    expect(inFuture).toBe(true);
  });
});
