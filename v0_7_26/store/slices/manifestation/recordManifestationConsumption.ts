import type { Action, ThunkAction } from '@reduxjs/toolkit';
import type { RootState } from '../..';
import { itemMap } from '../../../data/items/items';
import { trackManifestationConsumption } from '../breakthroughSlice';

/**
 * Item kinds whose consumption feeds the manifestation creativity-gift pool.
 * These are things the player actually goes through: crafting reagents and
 * combat consumables. Equipment, recipes, currency, etc are excluded.
 */
const TRACKED_KINDS = new Set([
  'consumable',
  'material',
  'pill',
  'reagent',
  'concoction',
  'recuperation',
  'fruit',
  'elixir',
]);

export const recordManifestationConsumption = (
  itemName: string,
  amount: number,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    if (amount <= 0) return;
    const state = getState();
    if (!state.breakthrough.lifeFlourishing?.manifestation) return;
    const def = itemMap[itemName];
    if (!def || !TRACKED_KINDS.has(def.kind)) return;
    dispatch(
      trackManifestationConsumption({
        item: itemName,
        amount,
        day: state.calendar.day,
      }),
    );
  };
};
