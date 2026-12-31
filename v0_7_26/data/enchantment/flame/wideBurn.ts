import { CraftingEquipmentEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

export const wideBurnEnchantments: CraftingEquipmentEnchantment[] = realms.flatMap(
  (realm): CraftingEquipmentEnchantment[] =>
    rarities.map(
      (rarity): CraftingEquipmentEnchantment => ({
        kind: `wideBurn_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'flame',
        name: 'Wide Burn',
        stats: {
          ...getCraftingEquipmentStats(
            realm,
            'Late',
            {
              pool: 0,
              intensity: 0.05 + rarities.indexOf(rarity) * 0.025,
              control: 0.02 + rarities.indexOf(rarity) * 0.01,
            },
            'flame',
          ),
        },
      }),
    ),
);
