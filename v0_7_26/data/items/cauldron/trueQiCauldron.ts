import { CauldronItem } from '../../../types/item';

import icon from '../../../assets/item/cauldron/trueQiCauldron.png';
import { Realm, realmToTier, realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

export const trueQiCauldrons: CauldronItem[] = realms.map((e) => ({
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    e,
    'Late',
    { pool: 1.3, control: 0, intensity: 0.2 },
    'cauldron',
  ),
  name: `True Qi Cauldron (${realmToTier[e]})`,
  description:
    'This cauldron is forged from the most qi-attuned of materials available, a therefore boasts unparalleled qi affinity. A crafter using this cauldron finds their refinements flowing with exceptional ease, causing this item to always be in great demand.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  valueTier: 2,
}));

export const trueQiCauldronMap: Record<Realm, CauldronItem> = trueQiCauldrons.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CauldronItem>,
);
