import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/artefactBlank.png';
import { realms, realmToTier, Realm } from '../../../types/realm';

export const artefactBlanks: CraftingItem[] = realms.map((e) => ({
  kind: 'material',
  name: `Artefact Blank (${realmToTier[e]})`,
  description: 'An unfinished artefact, ready to be forged into any form the artisan requires.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
  valueTier: 3,
}));

export const artefactBlankMap: Record<Realm, CraftingItem> = artefactBlanks.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingItem>,
);
