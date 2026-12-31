// @vitest-environment jsdom
import React, { Profiler } from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { Item } from '../../types/item';
import ItemComponent from './ItemComponent';

vi.mock('../audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
afterEach(cleanup);

it.each([false, true])(
  'only updates an item icon for its own expedition count (expedition=%s)',
  (expedition) => {
    const item: Item = {
      kind: 'material',
      name: 'Test ore',
      description: '',
      icon: '',
      stacks: 2,
      rarity: 'mundane',
      realm: 'any',
    };
    const other: Item = { ...item, name: 'Other ore' };
    const initial = {
      inventory: { favoritedItems: [], recipes: [] },
      player: { knownManuals: [], player: { craftingTechniques: [], knownTechniques: [] } },
      expedition: { foundItems: [{ item, count: 2 }] },
    };
    const store = configureStore({
      reducer: (state = initial, action) => {
        if (action.type === 'other-loot')
          return {
            ...state,
            expedition: {
              foundItems: [
                { item, count: 2 },
                { item: other, count: 5 },
              ],
            },
          };
        if (action.type === 'matching-loot')
          return { ...state, expedition: { foundItems: [{ item, count: 3 }] } };
        return state;
      },
    });
    const commits = vi.fn();
    const view = render(
      <Provider store={store}>
        <Profiler id="item" onRender={commits}>
          <ItemComponent item={item} equipped={false} expedition={expedition} />
        </Profiler>
      </Provider>,
    );
    commits.mockClear();
    act(() => {
      store.dispatch({ type: 'other-loot' });
    });
    expect(commits).not.toHaveBeenCalled();
    act(() => {
      store.dispatch({ type: 'matching-loot' });
    });
    if (expedition) {
      expect(commits).toHaveBeenCalled();
      expect(view.getByRole('figure').getAttribute('aria-label')).toContain('3 stacks');
    } else expect(commits).not.toHaveBeenCalled();
  },
);
