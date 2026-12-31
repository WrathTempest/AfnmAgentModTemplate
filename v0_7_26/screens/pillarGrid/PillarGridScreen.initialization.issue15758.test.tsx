// @vitest-environment jsdom
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../store';
import { getPillarTilePool, getPillarExpansionCost } from './pillarUtils';
import { setFlag } from '../../store/slices/gameDataSlice';
import { updatePlayer } from '../../store/slices/playerSlice';
import { planPillarBoardEdit, planPillarExpansion } from '../../store/pillarBoardAction';
import { updateBreakthrough } from '../../store/slices/breakthroughSlice';
import { initialGrid } from './initialGrid';
import { PillarGridScreen } from './PillarGridScreen';

vi.mock('@mui/material/styles', () => ({ useTheme: () => ({ spacing: () => '-8px' }) }));
vi.mock('../../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../../components/hooks/useDiscordPresence', () => ({ useDiscordPresence: () => {} }));
vi.mock('../../components/hooks/analytics/AnalyticsContext', () => ({
  useAnalytics: () => ({ addDesignEvent: () => {} }),
}));
vi.mock('../../components/hooks/keybinding/useKeybinding', () => ({ useKeybinding: () => {} }));
vi.mock('../../components/effects/TwinkleStars', () => ({ default: () => null }));
vi.mock('../../components/tutorial/TutorialWrapper', () => ({
  default: ({ children }: { children?: React.ReactNode }) => children,
}));
vi.mock('../../components/mui/GameIconButton', () => ({
  GameIconButton: ({ children }: { children?: React.ReactNode }) => children,
}));
vi.mock('./PillarGrid', () => ({ PillarGrid: () => null }));

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

afterEach(() => {
  cleanup();
});

it('keeps all tiles in the pool after fracturing the last tile (issue #16140)', () => {
  const store = makeStore();
  const edit = planPillarBoardEdit(
    { grid: ['0-0'], shards: [], activatedShards: [], expansionQiSpent: 0 },
    [],
    { grid: [], shards: [] },
    {},
  );
  if (!edit) throw new Error('Expected the last tile to be removable');
  store.dispatch(edit);

  render(createElement(Provider, { store, children: createElement(PillarGridScreen) }));

  expect(store.getState().breakthrough.pillarCreation).toMatchObject({
    grid: [],
    shards: [],
    expansionQiSpent: 0,
  });
  expect(getPillarTilePool(store.getState().breakthrough.pillarCreation, {})).toBe(
    initialGrid.length,
  );
});

describe('PillarGridScreen initialization (issue #15758)', () => {
  it('restores the base grid while preserving bonus tiles granted before Pillar Creation', () => {
    const store = makeStore();
    store.dispatch(setFlag({ flag: 'bonusTiles', value: 1 }));
    store.dispatch(
      updateBreakthrough({
        ...store.getState().breakthrough,
        pillarCreation: {
          grid: [],
          shards: [],
          activatedShards: [],
          tilePool: 1,
        },
      }),
    );

    render(
      createElement(Provider, {
        store,
        children: createElement(PillarGridScreen),
      }),
    );

    expect(store.getState().breakthrough.pillarCreation?.grid).toEqual(initialGrid);
    expect(store.getState().breakthrough.pillarCreation?.shards).toHaveLength(2);
    const state = store.getState();
    expect(getPillarTilePool(state.breakthrough.pillarCreation, state.gameData.flags)).toBe(1);
  });
});

it('charges Qi and grants only the purchased and bonus tiles despite stale pool data', () => {
  const store = makeStore();
  const flags = { bonusTiles: 2 };
  const pillar = {
    grid: initialGrid,
    shards: [],
    activatedShards: [],
    expansionQiSpent: 0,
    tilePool: 999,
  };
  store.dispatch(updateBreakthrough({ ...store.getState().breakthrough, pillarCreation: pillar }));
  const first = getPillarExpansionCost(initialGrid.length, 0, {});
  const second = getPillarExpansionCost(initialGrid.length + 1, 0, {});
  const qi = first + second;
  store.dispatch(updatePlayer({ ...store.getState().player.player, qi }));
  expect(planPillarExpansion(pillar, flags, first - 1, 'one')).toBeUndefined();
  expect(planPillarExpansion(pillar, flags, qi, 'one')?.payload).toBe(first);
  const purchase = planPillarExpansion(pillar, flags, qi, 'max');
  if (!purchase) throw new Error('Expected two affordable tiles');
  store.dispatch(purchase);
  const state = store.getState();
  const expanded = state.breakthrough.pillarCreation;
  if (!expanded) throw new Error('Missing pillar');
  expect(state.player.player.qi).toBe(0);
  expect(expanded.expansionQiSpent).toBe(qi);
  expect(getPillarTilePool(expanded, flags)).toBe(4);
  const grid = [...initialGrid, '3-0', '4-0', '5-0', '6-0'];
  expect(planPillarBoardEdit(expanded, [], { grid, shards: [] }, flags)).toBeDefined();
  expect(
    planPillarBoardEdit(expanded, [], { grid: [...grid, '7-0'], shards: [] }, flags),
  ).toBeUndefined();
});

it('lets an oversized legacy board shrink without turning excess tiles into credit', () => {
  const pillar = {
    grid: [...initialGrid, '3-0', '4-0'],
    shards: [{ shard: 'Yichan Formation Core', pos: { x: 3, y: 0, rotation: 0 } }],
    activatedShards: [],
    expansionQiSpent: 0,
  };
  const cleared = planPillarBoardEdit(pillar, [], { grid: pillar.grid, shards: [] }, {});
  if (!cleared) throw new Error('Expected to recover placed shards');
  const grid = [...initialGrid, '3-0'];
  const fractured = planPillarBoardEdit(cleared.payload.pillar, [], { grid, shards: [] }, {});
  if (!fractured) throw new Error('Expected to remove an excess tile');
  expect(getPillarTilePool(fractured.payload.pillar, {})).toBe(0);
  expect(
    planPillarBoardEdit(fractured.payload.pillar, [], { grid: pillar.grid, shards: [] }, {}),
  ).toBeUndefined();
});
