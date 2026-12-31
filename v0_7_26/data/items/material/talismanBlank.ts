import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/talismanBlank.png';
import { realms, realmToTier, Realm } from '../../../types/realm';

export const talismanBlanks: CraftingItem[] = realms.map((e) => ({
  kind: 'material',
  name: `Talisman Blank (${realmToTier[e]})`,
  description: 'An unfinished talisman, ready to be inscribed with any forms the artisan requires.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
  valueTier: 3,
}));

export const talismanBlankMap: Record<Realm, CraftingItem> = talismanBlanks.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingItem>,
);
