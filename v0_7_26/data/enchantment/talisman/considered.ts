import { EnchantmentMap, TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';

export const consideredEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities.map((rarity): TalismanEnchantment => ({
      kind: `considered_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'talisman',
      name: 'Considered',
      combatStats: {
        critchance:
          Math.floor(realms.indexOf(realm) / 2) + Math.floor((rarities.indexOf(rarity) + 1) * 2),
        defense: getClothingDefense(realm, 0.2 + rarities.indexOf(rarity) * 0.05),
        power: -Math.floor(
          getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
            (0.08 + rarities.indexOf(rarity) * 0.05),
        ),
      },
    })),
);

export const talismanConsideredEnchantmentMap: EnchantmentMap<TalismanEnchantment> =
  createEnchantmentMap(consideredEnchantments);
