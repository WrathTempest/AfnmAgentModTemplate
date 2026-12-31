/** @vitest-environment jsdom */
import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { act, cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, expect, it, vi } from 'vitest';
import { consumedMessages } from '../../store/slices/crafting/craftingSlice';
import type { CraftingMessage } from '../../types/entity';
import { CraftingMessages } from './CraftingMessages';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it('keeps rapid turns from building a backlog of floating numbers', () => {
  vi.useFakeTimers();
  const initialState: { player: { messages: CraftingMessage[] } } = { player: { messages: [] } };
  const craft = createSlice({
    name: 'fixture',
    initialState,
    reducers: {
      emit(state, action: PayloadAction<CraftingMessage[]>) {
        state.player.messages.push(...action.payload);
      },
    },
    extraReducers: (builder) => {
      builder.addCase(consumedMessages, (state) => {
        state.player.messages = [];
      });
    },
  });
  const store = configureStore({ reducer: { crafting: craft.reducer } });
  const getPosition = vi.fn(() => new DOMRect(10, 10, 20, 20));
  const { container, getByText } = render(
    <Provider store={store}>
      <CraftingMessages getPosition={getPosition} />
    </Provider>,
  );

  for (let turn = 0; turn < 24; turn++) {
    const messages = Array.from({ length: 10 }, (_, i): CraftingMessage => {
      const id = turn * 10 + i;
      return { id, text: String(id), color: 'gold', bindPoint: 'stability', lifetime: 2000 };
    });
    act(() => {
      store.dispatch(craft.actions.emit(messages));
    });
    expect(container.children.length).toBeLessThanOrEqual(20);
  }
  expect(getPosition).toHaveBeenCalledTimes(24);
  expect(getByText('239')).toBeTruthy();
  expect(store.getState().crafting.player.messages).toHaveLength(0);
  act(() => {
    vi.advanceTimersByTime(2000);
  });
  expect(container.children).toHaveLength(0);
});
