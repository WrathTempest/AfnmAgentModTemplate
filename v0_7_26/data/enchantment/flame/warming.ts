import { CraftingEquipmentEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

export const warmingEnchantments: CraftingEquipmentEnchantment[] = realms.flatMap(
  (realm): CraftingEquipmentEnchantment[] =>
    rarities.map(
      (rarity): CraftingEquipmentEnchantment => ({
        kind: `warming_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'flame',
        name: 'Warming',
        stats: {
          ...getCraftingEquipmentStats(
            realm,
            'Late',
            { pool: 0, intensity: 0, control: 0.05 + rarities.indexOf(rarity) * 0.03 },
            'flame',
          ),
        },
      }),
    ),
);
