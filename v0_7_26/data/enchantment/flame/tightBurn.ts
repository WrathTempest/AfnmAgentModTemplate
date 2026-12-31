import { CraftingEquipmentEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

export const tightBurnEnchantments: CraftingEquipmentEnchantment[] = realms.flatMap(
  (realm): CraftingEquipmentEnchantment[] =>
    rarities.map(
      (rarity): CraftingEquipmentEnchantment => ({
        kind: `tightBurn_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'flame',
        name: 'Tight Burn',
        stats: {
          ...getCraftingEquipmentStats(
            realm,
            'Late',
            {
              pool: 0,
              intensity: 0.02 + rarities.indexOf(rarity) * 0.02,
              control: 0.035 + rarities.indexOf(rarity) * 0.02,
            },
            'flame',
          ),
        },
      }),
    ),
);
