import { CraftingItem } from '../../../types/item';
import { realms, realmToTier, Realm } from '../../../types/realm';

import icon from '../../../assets/item/material/shadowCore.png';

export const shadowCores: CraftingItem[] = realms.map((e) => ({
  kind: 'material',
  name: `Shadow Core (${realmToTier[e]})`,
  description:
    'The core of one of the shadow-formed denizens of the depths of the Yinying Mine. Mere contact with the item is enough to curse the toucher with sickness, and prolonged exposure often leads to weakness, and eventually death.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
  valueTier: 6,
}));

export const shadowCoreMap: Record<Realm, CraftingItem> = shadowCores.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingItem>,
);
