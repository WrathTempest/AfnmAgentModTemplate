import type { Item, ItemDesc } from '../types/item';
import { bloomCorruption } from '../data/mine/yuMai/bloomCorruption';
import { getFullItem } from './getFullItem';
import { pickDefaultHarmony } from './harmonyAugment';

export const bloomAltarUnlocked = 'buriedAltarUnlocked';
export const bloomAltarNextUse = 'buriedAltarNextUse';
export const bloomCleansingAltarNextUse = 'buriedAltarCleansingNextUse';

export const canBloomImbue = (item: Item): boolean =>
  !item.corruption &&
  ['artefact', 'talisman', 'clothing', 'mount', 'cauldron', 'flame'].includes(item.kind);

export const buildBloomImbuedItem = (item: ItemDesc): ItemDesc | undefined => {
  const full = getFullItem(item);
  if (!canBloomImbue(full)) return undefined;
  return {
    ...item,
    stacks: 1,
    corruption: bloomCorruption.name,
    harmonyAugment: {
      type: item.harmonyAugment?.type ?? pickDefaultHarmony(full) ?? 'forge',
      quality: (item.harmonyAugment?.quality ?? 0) + 5,
    },
  };
};

export const canBloomCleanse = (item: Item): boolean =>
  item.corruption?.name === bloomCorruption.name && (item.harmonyAugment?.quality ?? 0) >= 5;

export const buildBloomCleansedItem = (item: ItemDesc): ItemDesc | undefined => {
  const full = getFullItem(item);
  if (!canBloomCleanse(full) || !full.harmonyAugment) return undefined;
  return {
    ...item,
    stacks: 1,
    corruption: null,
    harmonyAugment: {
      ...full.harmonyAugment,
      quality: full.harmonyAugment.quality - 5,
    },
  };
};
