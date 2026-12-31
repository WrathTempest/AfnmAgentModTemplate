import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { setSelectedElixir } from '../../store/slices/breakthroughSlice';
import { getFullItem } from '../../util/getFullItem';
import { itemsMatch } from '../../util/itemMatching';
import type { ElixirItem, Item, ItemDesc } from '../../types/item';

export interface SelectedElixirSlot {
  /** The ItemDesc stored in Redux. Undefined when no elixir is slotted. */
  selected: ItemDesc | undefined;
  /**
   * The live `Item` resolved from the current inventory. Falls back to the largest elixir
   * when the saved selection is unavailable. Null when no elixirs remain.
   */
  live: ElixirItem | null;
  /**
   * Replace the slotted elixir. Accepts the picker-provided `Item` (or null /
   * undefined to clear the slot); the identifying fields are stripped down to
   * an `ItemDesc` before persisting so the slot survives restocks and only
   * carries the minimum needed for `itemsMatch`.
   */
  set: (item: Item | null | undefined) => void;
  /** Lower-level setter that accepts the raw desc directly. */
  setDesc: (item: ItemDesc | undefined) => void;
}

/**
 * Strip the presentational fields off an `Item`, leaving only the identifying
 * info needed by `itemsMatch` for live inventory lookup. `Item.enchantment`
 * carries the full resolved enchantment object, but `ItemDesc.enchantment`
 * only stores the `(kind, rarity)` tuple used as a match key, so we narrow
 * back to that shape here. The shape mirrors `ItemDesc` so the slot stays
 * small and serialisation-safe.
 */
const itemToDesc = (item: Item | null | undefined): ItemDesc | undefined => {
  if (!item) return undefined;
  return {
    name: item.name,
    enchantment: item.enchantment
      ? { kind: item.enchantment.kind, rarity: item.enchantment.rarity }
      : undefined,
    hiddenPotential: item.hiddenPotential,
    harmonyAugment: item.harmonyAugment,
  };
};

/**
 * Read and write the cross-screen elixir slot. Lives in `breakthrough.selectedElixir`
 * so the player's pick survives navigation between the technique mastery,
 * crafting technique mastery, and pillar expansion screens.
 *
 * Returns the slotted desc, a live inventory lookup suitable for direct UI use,
 * and a setter that accepts either the picker-provided `Item` (or `null` /
 * `undefined` to clear the slot).
 */
export const useSelectedElixir = (): SelectedElixirSlot => {
  const dispatch = useDispatch<AppDispatch>();
  const selected = useSelector((state: RootState) => state.breakthrough.selectedElixir);
  const inventoryItems = useSelector((state: RootState) => state.inventory.items);

  const elixirs = useMemo(
    () =>
      inventoryItems
        .map(getFullItem)
        .filter((item): item is ElixirItem => item.kind === 'elixir' && item.stacks > 0),
    [inventoryItems],
  );
  const live =
    elixirs.find((item) => selected && itemsMatch(item, selected)) ??
    elixirs.reduce<ElixirItem | null>(
      (largest, item) => (!largest || item.qi > largest.qi ? item : largest),
      null,
    );

  useEffect(() => {
    if (live ? !selected || !itemsMatch(live, selected) : selected !== undefined) {
      dispatch(setSelectedElixir(itemToDesc(live)));
    }
  }, [dispatch, live, selected]);

  const setDesc = (item: ItemDesc | undefined) => {
    // Normalise `null` to `undefined` so a cleared slot stays cleared on
    // rehydration; the slice expects `undefined` rather than `null`.
    dispatch(setSelectedElixir(item ?? undefined));
  };

  return {
    selected,
    live,
    set: (item) => setDesc(itemToDesc(item)),
    setDesc,
  };
};
