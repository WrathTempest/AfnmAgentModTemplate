// @vitest-environment jsdom
import { configureStore } from '@reduxjs/toolkit';
import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { expect, it, vi } from 'vitest';
import { pillarTilePill } from '../../../data/items/pills/consumablePills/pillarTilePill';
import { rootReducer } from '../../../store';
import { toggleFavoriteItem } from '../../../store/slices/inventorySlice';
import { getItemKey } from '../../../util/itemMatching';
import * as combat from '../../../util/createPlayerCombatEntity';
import * as crafting from '../../../util/createPlayerCraftingEntity';
import { useInventoryFilters } from './useInventoryFilters';

it('matches native categories and tooltip text with only the active Redux store', () => {
  const store = configureStore({ reducer: rootReducer });
  const combatPreview = vi.spyOn(combat, 'createPlayerCombatTooltipEntity');
  const craftingPreview = vi.spyOn(crafting, 'createPlayerCraftingEntity');
  try {
    const { result } = renderHook(
      () => useInventoryFilters(store.getState().player.player, store.getState().breakthrough),
      { wrapper: ({ children }) => <Provider store={store}>{children}</Provider> },
    );
    const { filters } = result.current;
    expect(filters.matchesInventoryCategory(pillarTilePill, 'pill')).toBe(true);
    expect(filters.matchesInventoryCategory(pillarTilePill, 'manual')).toBe(false);
    expect(filters.isUsableItem(pillarTilePill)).toBe(true);
    expect(filters.matchesInventoryCategory(pillarTilePill, 'usable')).toBe(true);
    expect(filters.matchesInventoryCategory(pillarTilePill, 'favourites')).toBe(false);
    store.dispatch(toggleFavoriteItem(getItemKey(pillarTilePill)));
    expect(filters.matchesInventoryCategory(pillarTilePill, 'favourites')).toBe(true);
    expect(
      filters.matchesInventoryCategory({ ...pillarTilePill, hiddenPotential: 1 }, 'favourites'),
    ).toBe(false);
    expect(filters.matchesInventorySearch(pillarTilePill, 'EXPANSION')).toBe(true);
    expect(combatPreview).not.toHaveBeenCalled();
    expect(craftingPreview).not.toHaveBeenCalled();

    expect(filters.matchesInventorySearch(pillarTilePill, '"maximum consumption"')).toBe(true);
    expect(filters.matchesInventorySearch(pillarTilePill, 'flagEffect')).toBe(false);
    expect(combatPreview).toHaveBeenCalledTimes(1);
    expect(craftingPreview).toHaveBeenCalledTimes(1);
  } finally {
    vi.restoreAllMocks();
  }
});
