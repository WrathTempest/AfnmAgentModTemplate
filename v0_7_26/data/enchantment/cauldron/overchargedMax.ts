import { CraftingEquipmentEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

export const overchargedMaxEnchantments: CraftingEquipmentEnchantment[] = realms.flatMap(
  (realm): CraftingEquipmentEnchantment[] =>
    rarities.map(
      (rarity): CraftingEquipmentEnchantment => ({
        kind: `overchargedMax_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'cauldron',
        name: 'Overcharged Max',
        stats: {
          ...getCraftingEquipmentStats(
            realm,
            'Late',
            {
              pool: 0.65 + rarities.indexOf(rarity) * 0.16,
              intensity: -0.3,
              control: -0.3,
            },
            'cauldron',
          ),
        },
      }),
    ),
);
