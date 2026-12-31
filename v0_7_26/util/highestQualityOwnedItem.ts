import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import type { ItemDesc } from '../types/item';
import { getEquippedFlames } from './equippedFlames';

type OwnedItemState = Pick<RootState, 'player' | 'inventory' | 'breakthrough'>;

export const highestQualityOwnedItem = createSelector(
  [(state: OwnedItemState) => state.player.player, (state: OwnedItemState) => state.inventory,
    (state: OwnedItemState) => state.breakthrough.qiCondensation?.art],
  (player, inventory, art) => {
    let best: ItemDesc | undefined;
    const consider = (item?: ItemDesc | null) => {
      if ((item?.harmonyAugment?.quality ?? 0) > (best?.harmonyAugment?.quality ?? 0)) best = item ?? undefined;
    };
    for (const item of [player.clothing, player.cauldron, ...getEquippedFlames(player),
      player.mount, ...player.artefacts, ...player.talismans, art]) consider(item);
    for (const item of inventory?.items ?? []) consider(item);
    for (const item of inventory?.storage ?? []) consider(item);
    return best;
  },
);
