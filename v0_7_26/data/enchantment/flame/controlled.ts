import { CraftingEquipmentEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

export const controlledEnchantments: CraftingEquipmentEnchantment[] = realms.flatMap(
  (realm): CraftingEquipmentEnchantment[] =>
    rarities.map(
      (rarity): CraftingEquipmentEnchantment => ({
        kind: `controlled_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'flame',
        name: 'Controlled',
        stats: {
          ...getCraftingEquipmentStats(
            realm,
            'Late',
            {
              pool: 0,
              intensity: 0.03 + rarities.indexOf(rarity) * 0.02,
              control: 0.03 + rarities.indexOf(rarity) * 0.02,
            },
            'flame',
          ),
        },
      }),
    ),
);
