import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/armourBlank.png';
import { Realm, realmToTier, realms } from '../../../types/realm';

export const armourBlanks: CraftingItem[] = realms.map((e) => ({
  kind: 'material',
  name: `Armour Blank (${realmToTier[e]})`,
  description:
    'An unfinished piece of armour, ready to be forged into any form the artisan requires.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
  valueTier: 3,
}));

export const armourBlankMap: Record<Realm, CraftingItem> = armourBlanks.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingItem>,
);
