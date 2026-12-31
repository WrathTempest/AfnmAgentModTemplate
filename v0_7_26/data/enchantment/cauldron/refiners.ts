import { CraftingEquipmentEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

export const refinersEnchantments: CraftingEquipmentEnchantment[] = realms.flatMap(
  (realm): CraftingEquipmentEnchantment[] =>
    rarities.map(
      (rarity): CraftingEquipmentEnchantment => ({
        kind: `refiners_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'cauldron',
        name: 'Refiners',
        stats: {
          ...getCraftingEquipmentStats(
            realm,
            'Late',
            {
              pool: 0,
              intensity: 0.01 + rarities.indexOf(rarity) * 0.01,
              control: 0.02 + rarities.indexOf(rarity) * 0.015,
            },
            'cauldron',
          ),
        },
      }),
    ),
);
