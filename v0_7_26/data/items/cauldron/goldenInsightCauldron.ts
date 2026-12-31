import { CauldronItem } from '../../../types/item';

import icon from '../../../assets/item/cauldron/goldenInsightCauldron.png';
import { Realm, realmToTier, realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

export const goldenInsightCauldrons: CauldronItem[] = realms.map((e) => ({
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    e,
    'Late',
    {
      pool: 0,
      control: 0.35,
      intensity: 0.6,
    },
    'cauldron',
  ),
  name: `Golden Insight Cauldron (${realmToTier[e]})`,
  description:
    'A user of this cauldron finds themselves instantly able to discern the flaws in their craft, and the methods with which to fix them. As a result, perfect crafts flow from this cauldron like water.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const goldenInsightCauldronMap: Record<Realm, CauldronItem> = goldenInsightCauldrons.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CauldronItem>,
);
