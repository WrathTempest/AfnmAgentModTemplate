// @vitest-environment jsdom
import { configureStore } from '@reduxjs/toolkit';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { sixfoldRecastingPill as pill } from '../../../../data/items/pills/consumablePills/sixfoldRecastingPill';
import { rootReducer } from '../../../../store';
import { updateBreakthrough } from '../../../../store/slices/breakthroughSlice';
import { addItem, removeItem } from '../../../../store/slices/inventorySlice';
import { updatePlayer } from '../../../../store/slices/playerSlice';
import { SfxManagerContext } from '../../../audio/AudioManagerContext';
import { PlayerEntitiesProvider } from '../../../contexts/playerEntities/PlayerEntitiesContext';
import { InventoryActionHost } from '../InventoryActionHost';
import { MemoInventoryItem } from '../InventoryItem';

// GameButton has a shared 300 ms cooldown, including across dialogs.
let offset = 0;
function click(name: string) {
  offset += 500;
  fireEvent.click(button(name));
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function openPicker(lifespan = 90) {
  const store = configureStore({ reducer: rootReducer });
  const player = store.getState().player.player;
  store.dispatch(
    updatePlayer({
      ...player,
      physicalStats: { ...player.physicalStats, flesh: 24, eyes: 8 },
      socialStats: { ...player.socialStats, age: 18, lifespan },
    }),
  );
  store.dispatch(addItem({ name: pill.name, stacks: 2 }));
  render(
    <Provider store={store}>
      <PlayerEntitiesProvider>
        <SfxManagerContext.Provider value={{ playSfx: vi.fn() }}>
          <InventoryActionHost>
            <MemoInventoryItem item={pill} actionsOnly />
          </InventoryActionHost>
        </SfxManagerContext.Provider>
      </PlayerEntitiesProvider>
    </Provider>,
  );
  const now = Date.now;
  vi.spyOn(Date, 'now').mockImplementation(() => now() + offset);
  click('Redistribute Stats');
  return store;
}

const confirm = () => button('Consume for 33 years of lifespan');
const input = (name: string) => screen.getByRole<HTMLInputElement>('textbox', { name });
const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });

describe('Sixfold Recasting Pill', () => {
  it('protects both floors, allows direct assignment beyond 15 and charges once on confirmation', () => {
    const store = openPicker();
    const before = store.getState().player.player;
    expect(confirm().disabled).toBe(true);
    expect(button('Decrease Eyes').disabled).toBe(true);
    click('Free All Points');
    expect(input('Flesh').value).toBe('10');
    expect(input('Eyes').value).toBe('8');
    expect(button('Decrease Flesh').disabled).toBe(true);
    expect(confirm().disabled).toBe(true);
    fireEvent.change(input('Eyes'), { target: { value: '23' } });
    fireEvent.blur(input('Eyes'));
    expect(input('Eyes').value).toBe('8');
    fireEvent.change(input('Eyes'), { target: { value: '22' } });
    fireEvent.blur(input('Eyes'));
    expect(button('Increase Eyes').disabled).toBe(true);
    expect(store.getState().player.player).toBe(before);
    click('Consume for 33 years of lifespan');
    const state = store.getState();
    expect(state.player.player.physicalStats).toEqual({
      ...before.physicalStats,
      flesh: 10,
      eyes: 22,
    });
    expect(state.player.player.socialStats).toEqual({ ...before.socialStats, lifespan: 57 });
    expect(state.inventory.items.find((i) => i.name === pill.name)?.stacks).toBe(1);
  });

  it('moves one point per click, resets and discards pending changes on close', () => {
    const store = openPicker();
    const before = store.getState();
    click('Decrease Flesh');
    click('Increase Muscles');
    expect(input('Muscles').value).toBe('11');
    expect(confirm().disabled).toBe(false);
    click('Reset');
    expect(input('Flesh').value).toBe('24');
    expect(confirm().disabled).toBe(true);
    expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull();
    click('Decrease Flesh');
    click('Increase Muscles');
    click('Close');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(store.getState().player).toBe(before.player);
    expect(store.getState().inventory).toBe(before.inventory);
  });

  it('requires enough remaining lifespan and a pill still in inventory', () => {
    const store = openPicker(50);
    click('Decrease Flesh');
    click('Increase Muscles');
    expect(confirm().disabled).toBe(true);
    const player = store.getState().player.player;
    act(() => {
      store.dispatch(
        updatePlayer({ ...player, socialStats: { ...player.socialStats, lifespan: 51 } }),
      );
    });
    expect(confirm().disabled).toBe(false);
    act(() => {
      store.dispatch(removeItem({ name: pill.name, stacks: 2 }));
    });
    expect(confirm().disabled).toBe(true);
  });

  it('shows the awakened path and forged name while retaining the base values during incursions', () => {
    const store = openPicker();
    act(() => {
      store.dispatch(
        updateBreakthrough({
          previous: {},
          bodyForging: {
            forging: {
              count: 2,
              forgedStats: {
                flesh: true,
                eyes: true,
                muscles: false,
                dantian: false,
                meridians: false,
                digestion: false,
              },
            },
          },
          greaterMeridianOpening: { open: true, count: 1, opened: { eyes: 'Empyrean Eyes' } },
          lifeFlourishing: {
            unlockedSpecies: [],
            storedFigments: [],
            activeIncursions: [{ id: 'test', spawnedYear: 1, spawnedMonth: 1 }],
          },
        }),
      );
    });
    expect(document.querySelector('[data-awakening-path="Empyrean Eyes"]')).toBeTruthy();
    expect(input('Astral Eyes').value).toBe('8');
    expect(input('Immortal Flesh').value).toBe('24');
    click('Free All Points');
    expect(input('Dragon Flesh').value).toBe('10');
    fireEvent.change(input('Astral Eyes'), { target: { value: '20' } });
    expect(input('Celestial Eyes').value).toBe('20');
    fireEvent.change(input('Celestial Eyes'), { target: { value: '22' } });
    expect(input('Empyrean Eyes').value).toBe('22');
  });
});
