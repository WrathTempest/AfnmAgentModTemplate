import { CraftingEquipmentEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';

export const delicateEnchantments: CraftingEquipmentEnchantment[] = realms.flatMap(
  (realm): CraftingEquipmentEnchantment[] =>
    rarities.map(
      (rarity): CraftingEquipmentEnchantment => ({
        kind: `delicate_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'cauldron',
        name: 'Delicate',
        stats: {
          ...getCraftingEquipmentStats(
            realm,
            'Late',
            { pool: 0, intensity: 0, control: 0.04 + rarities.indexOf(rarity) * 0.02 },
            'cauldron',
          ),
        },
      }),
    ),
);

export const craftingEquipmentDelicateEnchantmentMap: EnchantmentMap<CraftingEquipmentEnchantment> =
  createEnchantmentMap(delicateEnchantments);
