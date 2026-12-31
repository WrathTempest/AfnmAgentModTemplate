import { CraftingItem } from '../../../types/item';

import iconI from '../../../assets/item/material/realmbreakerCore.png';
import { Realm, realmToTier, realms } from '../../../types/realm';

export const realmbreakerCores: CraftingItem[] = realms.map((e) => ({
  kind: 'material',
  name: `Realmbreaker Core (${realmToTier[e]})`,
  description:
    'The core of a Realmbreaker beast, filled to the brim with the qi it collected during its life. The qi within is chaotic and unstable, refusing all attempts at control, and as such these cores are only usable by the most skilled of crafters.',
  icon: iconI,
  stacks: 1,
  rarity: 'incandescent',
  realm: e,
  valueTier: 25,
}));

export const realmbreakerCoreMap: Record<Realm, CraftingItem> = realmbreakerCores.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingItem>,
);
