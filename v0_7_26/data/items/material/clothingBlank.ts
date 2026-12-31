import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/clothingBlank.png';
import { realms, realmToTier, Realm } from '../../../types/realm';

export const clothingBlanks: CraftingItem[] = realms.map((e) => ({
  kind: 'material',
  name: `Clothing Blank (${realmToTier[e]})`,
  description:
    'An unfinished piece of clothing, ready to be stitched into any form the artisan requires.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
  valueTier: 3,
}));

export const clothingBlankMap: Record<Realm, CraftingItem> = clothingBlanks.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingItem>,
);
