import type { Item } from './item';

export type ReforgeItemSource = 'inventory' | 'equipped';

export interface UpgradeUtil {
  item: Item;
  upgrade: Item;
  costItems: Item[];
  source: ReforgeItemSource;
}

export interface PotentialUtil {
  item: Item;
  potentialUnlocked: Item;
  costItems: Item[];
}

export interface RetargetUtil {
  item: Item;
  retargeted: Item;
  costItems: Item[];
}
