import { CraftingEquipmentEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

export const perfectionistEnchantments: CraftingEquipmentEnchantment[] = realms.flatMap(
  (realm): CraftingEquipmentEnchantment[] =>
    rarities.map(
      (rarity): CraftingEquipmentEnchantment => ({
        kind: `perfectionist_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'cauldron',
        name: 'Perfectionist',
        stats: {
          ...getCraftingEquipmentStats(
            realm,
            'Late',
            { pool: 0, intensity: -0.4, control: 0.05 + rarities.indexOf(rarity) * 0.022 },
            'cauldron',
          ),
        },
      }),
    ),
);
