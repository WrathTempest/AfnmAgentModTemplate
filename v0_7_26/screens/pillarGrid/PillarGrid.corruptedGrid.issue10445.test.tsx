// @vitest-environment jsdom
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../store';
import { PillarGrid } from './PillarGrid';

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../../components/hooks/useSelectedElixir', () => ({
  useSelectedElixir: () => ({ selected: undefined, live: null, set: () => {}, setDesc: () => {} }),
}));

vi.mock('./ShardGrid', () => ({
  ShardGrid: ({ gridCells }: { gridCells: string[] }) => {
    new Set(gridCells);
    return createElement('div', { 'data-testid': 'shard-grid' });
  },
  GridSimulationResult: {},
}));

vi.mock('./StabilityDisplay', () => ({ StabilityDisplay: () => null }));
vi.mock('./PillarControlPanel', () => ({ PillarControlPanel: () => null }));
vi.mock('./PillarOverviewDialog', () => ({ PillarOverviewDialog: () => null }));
vi.mock('./PillarExpansionDialog', () => ({ PillarExpansionDialog: () => null }));

const renderPillarGrid = (store: ReturnType<typeof makeStore>) => {
  return render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(PillarGrid),
    ),
  );
};

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

afterEach(() => {
  cleanup();
});

describe('PillarGrid (issue #10445) - corrupted grid in save', () => {
  it('does not crash when pillarCreation.grid is a non-array object (corrupted save)', () => {
    const store = makeStore();
    store.dispatch({
      type: 'breakthrough/updateBreakthrough',
      payload: {
        ...store.getState().breakthrough,
        pillarCreation: {
          grid: {
            grid: ['0-0', '0-1'],
            shards: [],
            activatedShards: [],
            tilePool: 0,
          },
          shards: [],
          activatedShards: [],
          tilePool: 20,
        },
      },
    });

    expect(() => renderPillarGrid(store)).not.toThrow();
  });
});