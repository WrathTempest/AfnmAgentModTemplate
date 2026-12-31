// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { DrinkElixirRow } from './DrinkElixirRow';
import playerReducer from '../../store/slices/playerSlice';
import inventoryReducer, { removeItem } from '../../store/slices/inventorySlice';
import breakthroughReducer from '../../store/slices/breakthroughSlice';
import monthReducer from '../../store/slices/monthSlice';
import { condensedQiElixirMap } from '../../data/items/elixir/condensedQiElixir';
import { getMaxQi } from '../../util/getMaxQi';
import { getQiAbsorptionMultiplier } from '../../util/getQiAbsorptionMultiplier';
import type { InventoryItemState } from '../../types/reduxState';
import type { Item, ItemDesc } from '../../types/item';

vi.mock('../audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../mui/GameButton', () => ({
  GameButton: ({
    children,
    onClick,
    disabled,
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    'aria-label': label,
  }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      {children}
    </button>
  ),
}));
vi.mock('../tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));
vi.mock('./GameDialog', () => ({
  GameDialog: ({ children }: React.PropsWithChildren) => <section>{children}</section>,
}));
vi.mock('./ItemComponent', () => ({
  default: ({ onClick, onKeyDown }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button aria-label="Select Elixir" onClick={onClick} onKeyDown={onKeyDown} />
  ),
}));
vi.mock('./ItemPicker', () => ({
  ItemPicker: ({ onClick }: { onClick: (item: Item) => void }) => (
    <button onClick={() => onClick(condensedQiElixirMap.mundane)}>Choose smaller elixir</button>
  ),
}));

const small = condensedQiElixirMap.mundane;
const large = condensedQiElixirMap.bodyForging;
const makeStore = (items: InventoryItemState[], selected?: ItemDesc, qi = 0) => {
  const playerState = playerReducer(undefined, { type: 'init' });
  return configureStore({
    reducer: {
      player: playerReducer,
      inventory: inventoryReducer,
      breakthrough: breakthroughReducer,
      month: monthReducer,
    },
    preloadedState: {
      player: { ...playerState, player: { ...playerState.player, qi } },
      inventory: { ...inventoryReducer(undefined, { type: 'init' }), items },
      breakthrough: {
        ...breakthroughReducer(undefined, { type: 'init' }),
        selectedElixir: selected,
      },
    },
  });
};
const mount = (store: ReturnType<typeof makeStore>) =>
  render(
    <Provider store={store}>
      <DrinkElixirRow />
    </Provider>,
  );
const drinkMax = () => screen.getByRole<HTMLButtonElement>('button', { name: /Drink Until Max/ });
afterEach(cleanup);

describe('shared elixir control', () => {
  it('previews one elixir, switches to the batch on hover/focus, and updates the qi bar after drinking', () => {
    const store = makeStore([{ ...small, stacks: 100 }]);
    const before = store.getState();
    const qi = Math.floor(
      small.qi * getQiAbsorptionMultiplier(before.player.player, before.breakthrough),
    );
    const maxQi = getMaxQi('mundane', 'Early');
    mount(store);
    const previewWidth = () => parseFloat(screen.getByTestId('qi-fill-preview').style.width);
    expect(previewWidth()).toBeCloseTo((qi / maxQi) * 100);
    fireEvent.mouseEnter(drinkMax());
    expect(previewWidth()).toBe(100);
    fireEvent.mouseLeave(drinkMax());
    expect(previewWidth()).toBeCloseTo((qi / maxQi) * 100);
    fireEvent.focus(drinkMax());
    expect(previewWidth()).toBe(100);
    fireEvent.click(drinkMax());
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe(String(maxQi));
    expect(screen.queryByTestId('qi-fill-preview')).toBeNull();
  });

  it('opens the picker from the item icon with the keyboard', () => {
    mount(makeStore([{ ...small, stacks: 1 }]));
    fireEvent.keyDown(screen.getByRole('button', { name: 'Select Elixir' }), { key: 'Enter' });
    expect(screen.getByRole('button', { name: 'Choose smaller elixir' })).toBeTruthy();
  });

  it('defaults to the strongest elixir, remembers a choice across mounts, and falls back on depletion', () => {
    const store = makeStore([
      { ...small, stacks: 20 },
      { ...large, stacks: 1 },
    ]);
    const view = mount(store);
    expect(store.getState().breakthrough.selectedElixir?.name).toBe(large.name);
    fireEvent.click(screen.getByRole('button', { name: 'Select Elixir' }));
    fireEvent.click(screen.getByRole('button', { name: 'Choose smaller elixir' }));
    expect(store.getState().breakthrough.selectedElixir?.name).toBe(small.name);
    view.unmount();
    mount(store);
    expect(store.getState().breakthrough.selectedElixir?.name).toBe(small.name);
    act(() => {
      store.dispatch(removeItem({ ...small, stacks: 20 }));
    });
    expect(store.getState().breakthrough.selectedElixir?.name).toBe(large.name);
  });

  it('replaces an unavailable saved choice and ignores empty stacks', () => {
    const store = makeStore(
      [
        { ...small, stacks: 3 },
        { ...large, stacks: 0 },
      ],
      large,
    );
    mount(store);
    expect(store.getState().breakthrough.selectedElixir?.name).toBe(small.name);
  });

  it('drinks exactly one and records the absorbed qi', () => {
    const store = makeStore([{ ...small, stacks: 10 }]);
    const before = store.getState();
    const qi = Math.floor(
      small.qi * getQiAbsorptionMultiplier(before.player.player, before.breakthrough),
    );
    mount(store);
    fireEvent.click(screen.getByRole('button', { name: 'Drink' }));
    expect(store.getState().inventory.items[0].stacks).toBe(9);
    expect(store.getState().player.player.qi).toBe(qi);
    expect(store.getState().month.qi - before.month.qi).toBe(qi);
  });

  it('fills qi with the minimum number of elixirs and records only the qi gained', () => {
    const maxQi = getMaxQi('mundane', 'Early');
    const store = makeStore([{ ...small, stacks: 100 }], small, maxQi - 101);
    const before = store.getState();
    const qi = Math.floor(
      small.qi * getQiAbsorptionMultiplier(before.player.player, before.breakthrough),
    );
    mount(store);
    fireEvent.click(drinkMax());
    expect(store.getState().player.player.qi).toBe(maxQi);
    expect(store.getState().inventory.items[0].stacks).toBe(100 - Math.ceil(101 / qi));
    expect(store.getState().month.qi - before.month.qi).toBe(101);
    expect(drinkMax().disabled).toBe(true);
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Drink' }).disabled).toBe(true);
  });

  it('caps consumption at the selected stack and selects the remaining elixir', () => {
    const store = makeStore(
      [
        { ...small, stacks: 1 },
        { ...large, stacks: 1 },
      ],
      small,
    );
    mount(store);
    fireEvent.click(drinkMax());
    expect(store.getState().inventory.items).toHaveLength(1);
    expect(store.getState().inventory.items[0].name).toBe(large.name);
    expect(store.getState().inventory.items[0].stacks).toBe(1);
    expect(store.getState().breakthrough.selectedElixir?.name).toBe(large.name);
  });

  it.each([{ items: [] }, { items: [{ ...small, stacks: 0 }] }])(
    'hides the control without available elixirs: %j',
    ({ items }) => {
      const { container } = mount(makeStore(items));
      expect(container.innerHTML).toBe('');
    },
  );

  it('hides the control after consuming the last elixir', () => {
    const store = makeStore([{ ...small, stacks: 1 }]);
    const { container } = mount(store);
    fireEvent.click(screen.getByRole('button', { name: 'Drink' }));
    expect(store.getState().inventory.items).toHaveLength(0);
    expect(container.innerHTML).toBe('');
  });
});
