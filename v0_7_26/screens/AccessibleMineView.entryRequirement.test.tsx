// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../store';
import { AccessibleMineView } from './AccessibleMineView';
import { yinyingMineConfig } from '../data/mine/yinyingMineConfig';
import { hollowSpine } from '../data/mine/vaults/hollowSpine';
import { populateMineVault } from '../util/mineVaults';
import { getActiveMineConfig } from '../util/getActiveMineConfig';
import { flare } from '../data/items/flares/flares';
import type { MineConfig } from '../types/mineConfig';
import type { MineChamber, MineTile } from '../types/mine';

vi.mock('../util/getActiveMineConfig', () => ({ getActiveMineConfig: vi.fn() }));
vi.mock('../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../components/hooks/analytics/AnalyticsContext', () => ({
  useAnalytics: () => ({ addProgressionEvent: () => {} }),
}));
vi.mock('../components/game/ItemComponent', () => ({ default: () => null }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function openMine(
  config: MineConfig,
  tile: MineTile,
  reached: string[],
  flags: Record<string, number>,
) {
  vi.mocked(getActiveMineConfig).mockReturnValue(config);
  const initial = rootReducer(undefined, { type: '@@INIT' });
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initial,
      player: {
        ...initial.player,
        player: { ...initial.player.player, stances: [{ name: 'Ready', techniques: [] }] },
      },
      inventory: { ...initial.inventory, items: [{ name: flare.name, stacks: 1000 }] },
      gameData: { ...initial.gameData, flags },
      mine: {
        ...initial.mine,
        mines: {
          [config.id]: {
            tiles: { [`${tile.x},${tile.y}`]: tile },
            reached,
            lastReached: reached.at(-1),
          },
        },
      },
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
  const view = render(
    <Provider store={store}>
      <AccessibleMineView />
    </Provider>,
  );
  return { view, store };
}

describe('mine entry requirements', () => {
  it.each([false, true])(
    'shows the prerequisite before spending and allows entry when met: %s',
    (met) => {
      const chamber: MineChamber = {
        kind: 'event',
        name: 'Test Sluice',
        icon: '',
        description: 'A closed sluice.',
        condition: '1',
        rarity: 'mundane',
        entryRequirement: {
          condition: 'west && east',
          description: 'Restore both channels first.',
        },
        event: [{ kind: 'text', text: 'Inside the sluice.' }],
      };
      const config: MineConfig = {
        ...yinyingMineConfig,
        id: 'entry-test',
        sicknessStacks: undefined,
        depthStrata: [{ realm: 'coreFormation', progress: 'Late' }],
        vaults: [
          {
            id: 'entry-vault',
            name: 'Entry Vault',
            background: '',
            entryNode: 'entry',
            spawn: { strata: [{ realm: 'coreFormation', progress: 'Late' }], chance: 1 },
            nodes: [
              {
                id: 'entry',
                x: 1,
                y: 1,
                chamber: { ...chamber, name: 'Entry', entryRequirement: undefined },
              },
              { id: 'sluice', x: 3, y: 1, chamber },
            ],
            connections: [{ src: 'entry', dst: 'sluice' }],
          },
        ],
      };
      const tile: MineTile = {
        x: 0,
        y: 0,
        vaultId: 'entry-vault',
        chambers: [
          {
            x: 1,
            y: 1,
            chamber: {
              name: 'Entry',
              realm: 'coreFormation',
              realmProgress: 'Late',
              vaultId: 'entry-vault',
              vaultNodeId: 'entry',
            },
          },
          {
            x: 3,
            y: 1,
            chamber: {
              name: 'Test Sluice',
              realm: 'coreFormation',
              realmProgress: 'Late',
              vaultId: 'entry-vault',
              vaultNodeId: 'sluice',
            },
          },
        ],
        edges: { left: [], right: [], top: [], bottom: [] },
        edgeConnections: [],
        chamberConnections: [{ src: '1,1', dst: '3,1' }],
      };
      const { view, store } = openMine(config, tile, ['0,0 1,1'], { west: 1, east: met ? 1 : 0 });
      const button = view.getByRole('button', { name: /Test Sluice/ });
      expect(button.hasAttribute('disabled')).toBe(!met);
      const before = store.getState();
      fireEvent.click(button);
      if (met) {
        expect(view.queryByText('Restore both channels first.')).toBeNull();
        expect(store.getState().inventory.items[0].stacks).toBeLessThan(1000);
        expect(store.getState().gameEvent.sourceChamber).toBe('0,0 3,1');
      } else {
        expect(view.getByText('Restore both channels first.')).toBeDefined();
        expect(store.getState().inventory).toEqual(before.inventory);
        expect(store.getState().calendar).toEqual(before.calendar);
        expect(store.getState().gameEvent.gameEvent).toBeUndefined();
      }
    },
  );
});

it.each([
  { reached: ['4,8 2.35,5.79'], open: false },
  { reached: ['4,8 6.02,5.13'], open: false },
  { reached: ['4,8 2.35,5.79', '4,8 6.02,5.13'], open: true },
])('gates the Spinal Junction on its completed galleries: $reached', ({ reached, open }) => {
  const tile: MineTile = {
    x: 4,
    y: 8,
    chambers: [],
    chamberConnections: [],
    edgeConnections: [],
    edges: { left: [], right: [], top: [], bottom: [] },
  };
  populateMineVault(tile, hollowSpine, yinyingMineConfig);
  const { store, view } = openMine(yinyingMineConfig, tile, reached, { hollowSpineFilter: 1 });
  const button = view.getByRole('button', { name: /Spinal Junction/ });
  expect(button.hasAttribute('disabled')).toBe(!open);
  fireEvent.click(button);
  expect(store.getState().gameEvent.sourceChamber).toBe(open ? '4,8 4.28,5.92' : undefined);
});
