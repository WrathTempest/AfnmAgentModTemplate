import { CauldronItem } from '../../../types/item';
import { realms, realmToTier, Realm } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

import icon from '../../../assets/item/cauldron/reclamationCauldron.png';

export const reclamationCauldrons: CauldronItem[] = realms.map((e) => ({
  kind: 'cauldron',
  stats: {
    ...getCraftingEquipmentStats(
      e,
      'Early',
      { pool: 0.2, control: 0.21, intensity: 0.17 },
      'cauldron',
    ),
    qiCostReduction: 20,
  },
  name: `Reclamation Cauldron (${realmToTier[e]})`,
  description:
    "This cauldron eschews the standard force multiplication formations of the standard range of crafting devices, in favour of focusing on the most efficient usage of qi. A favourite of many alchemical purists, who insist that only a crafters own abilities should be the deciding factor in a fusion's success.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const reclamationCauldronMap: Record<Realm, CauldronItem> = reclamationCauldrons.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CauldronItem>,
);
