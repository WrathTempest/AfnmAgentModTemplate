import { ItemDesc } from '../../types/item';
import { itemMap } from '../../data/items/items';
import { potentialRealmToCost } from './potentialRealmToCost';
import { Realm } from '../../types/realm';

/** The per-star cost multiplier applied to non-upgrade materials during a reforge. */
export const REFORGE_COST_MODIFIER = 1.05;

/**
 * Returns the reforge material costs for an item, with the star-based cost scaling applied.
 * Non-upgrade materials are multiplied by REFORGE_COST_MODIFIER^stars.
 */
export const getReforgeMaterialCosts = (itemDesc: ItemDesc, realm: Realm): ItemDesc[] => {
  const rawCosts = potentialRealmToCost(itemDesc, realm);
  const stars = itemDesc.harmonyAugment?.quality ?? 0;
  return rawCosts.map((cost) => {
    const isUpgradeItem = itemMap[cost.name]?.kind === 'upgrade';
    const count =
      stars !== 0 && !isUpgradeItem
        ? Math.ceil((cost.stacks ?? 0) * REFORGE_COST_MODIFIER * stars)
        : (cost.stacks ?? 0);
    return { ...cost, stacks: count };
  });
};
