import { CraftingItem } from '../../../types/item';

import iconI from '../../../assets/item/material/lesserSpiritCore.png';
import { Realm, realmToTier, realms } from '../../../types/realm';

export const spiritCores: CraftingItem[] = realms.map((e) => ({
  kind: 'material',
  name: `Spirit Core (${realmToTier[e]})`,
  description:
    'The core of a spirit beast, filled to the brim with the qi it collected during its life. Can be used to craft items that require some measure of independent qi manipulation.',
  icon: iconI,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
  valueTier: 5,
}));

export const spiritCoreMap: Record<Realm, CraftingItem> = spiritCores.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingItem>,
);
