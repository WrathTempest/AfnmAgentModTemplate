import { CraftingEquipmentEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

export const burningEnchantments: CraftingEquipmentEnchantment[] = realms.flatMap(
  (realm): CraftingEquipmentEnchantment[] =>
    rarities.map(
      (rarity): CraftingEquipmentEnchantment => ({
        kind: `burning_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'flame',
        name: 'Burning',
        stats: {
          ...getCraftingEquipmentStats(
            realm,
            'Late',
            { pool: 0, intensity: 0.08 + rarities.indexOf(rarity) * 0.035, control: 0 },
            'flame',
          ),
        },
      }),
    ),
);
