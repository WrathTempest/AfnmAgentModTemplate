import {
  bottleneckBreakthroughPillMap,
  bottleneckBreakthroughPillPlusMap,
} from '../data/items/breakthrough/bottleneck';
import type { BreakthroughState } from '../types/breakthrough';
import type { BreakthroughItem } from '../types/item';
import type { Realm, RealmProgress } from '../types/realm';
import type { InventoryItemState } from '../types/reduxState';

export const getBottleneckPill = (
  realm: Realm,
  tier: RealmProgress,
  items: readonly InventoryItemState[],
  breakthrough: BreakthroughState,
): BreakthroughItem | undefined => {
  const pills =
    tier === 'Middle'
      ? [bottleneckBreakthroughPillMap[realm], bottleneckBreakthroughPillPlusMap[realm]]
      : [bottleneckBreakthroughPillPlusMap[realm]];

  // Older saves can already have a pill removed from inventory into this slot.
  return (
    pills.find((pill) => pill.name === breakthrough.bottleneck?.[realm]?.[tier]) ??
    pills.find((pill) => items.some((item) => item.name === pill.name && item.stacks > 0))
  );
};
