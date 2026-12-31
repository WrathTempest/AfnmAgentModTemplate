import { unknownItem } from '../../data/items/unknownItem';
import { rarities } from '../../types';
import { ItemWCount } from '../../types/expedition';
import { getFullItem } from '../../util/getFullItem';

export const calculatePlayerShare = (items: ItemWCount[], playerShare: number): ItemWCount[] => {
  //evaluate if the playershare is high enough to warrant getting high tier items
  const itemPool = items
    .map((e) => getFullItem(e.item))
    .filter((e) => {
      if (!e || e.name === unknownItem.name) {
        return false;
      } //item doesn't exit, go next

      const rarityIndex = rarities.indexOf(e.rarity);
      if (rarityIndex > Math.round(playerShare / 10)) {
        return false;
      } //if the item rarity index is higher than the player's share after rounding, go next
      // (eg; incandescent item = 5, playershare is 48 -> 4.8 -> rounded -> 5 -> item is valid)
      // however transcesndent = 6, 6 > 5, transcendent items are dropped

      return true;
    });

  const weightedPool: ItemWCount[] = [];

  //push items to the weighted after they've been slimmed by rarity and reduced by share percentage
  itemPool.forEach((e) => {
    let count = 0;
    //pull in the stacks found in each
    let item = items.find((w) => w.item.name === e.name);
    if (item) {
      count += item.count;
    }

    //We check eligibility based on rarity and playershare
    if (rarities.indexOf(e.rarity) <= Math.round(playerShare / 10)) {
      //finally we use the playershare to determine how many are added to the pool
      count = Math.round(count * (playerShare / 100));
      if (count > 0) {
        weightedPool.push({ item: e, count: count });
      }
    }
  });
  return weightedPool;
};
