import { CraftingEquipmentEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { tr } from '../../../util/translation';

export const empoweredMastersEnchantments: CraftingEquipmentEnchantment[] = realms.flatMap(
  (realm): CraftingEquipmentEnchantment[] =>
    rarities.map(
      (rarity): CraftingEquipmentEnchantment => ({
        kind: `empoweredMasters_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'cauldron',
        name: 'Empowered Masters',
        displayName: tr("Master's Touch", {}, 'enchantment'),
        stats: {
          ...getCraftingEquipmentStats(
            realm,
            'Late',
            {
              pool: -0.4,
              intensity: 0.025 + rarities.indexOf(rarity) * 0.015,
              control: 0.025 + rarities.indexOf(rarity) * 0.015,
            },
            'cauldron',
          ),
        },
      }),
    ),
);
