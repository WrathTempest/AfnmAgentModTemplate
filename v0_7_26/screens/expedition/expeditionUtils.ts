import { Item, rarityToColour } from '../../types';
import { ItemWCount } from '../../types/expedition';
import { getFullItem } from '../../util/getFullItem';

export const getItemPointValue = (item: ItemWCount): number => {
  const fullItem = getFullItem(item.item);
  // Rarity-based pricing: mundane/qitouched/empowered=1p, resplendent=2p, incandescent=3p, transcendent=4p
  switch (fullItem.rarity) {
    case 'resplendent':
      return 2;
    case 'incandescent':
      return 3;
    case 'transcendent':
      return 4;
    default:
      return 1;
  }
};

export const getCombinedItems = (
  firstArray: ItemWCount[],
  secondArray: ItemWCount[],
): ItemWCount[] => {
  const combined = new Map<string, ItemWCount>();
  [...firstArray, ...secondArray].forEach((entry) => {
    const key = entry.item.name;

    if (combined.has(key)) {
      combined.get(key)!.count += entry.count;
    } else {
      combined.set(key, { ...entry });
    }
  });

  //create the array from combined
  const allItems = Array.from(combined.values());
  return allItems;
};

export const getItemBgCol = (item: Item) => {
  let col = rarityToColour[item.rarity];

  if (item.rarity === 'transcendent') {
    col = '#71bfb4';
  }

  return `radial-gradient(circle, ${col} 0%, ${col} 30%,  ${col}22 70%)`;
};
