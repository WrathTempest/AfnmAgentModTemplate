import { EnchantmentMap, TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getScaledStat } from '../../../util/entityUtils';

export const wildEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities.map(
      (rarity): TalismanEnchantment => ({
        kind: `wild_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'talisman',
        name: 'Wild',
        combatStats: {
          critchance: -Math.floor((rarities.indexOf(rarity) + 1) * 2),
          power: Math.floor(
            getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
              (0.07 + rarities.indexOf(rarity) * 0.035),
          ),
        },
      }),
    ),
);

export const talismanWildEnchantmentMap: EnchantmentMap<TalismanEnchantment> =
  createEnchantmentMap(wildEnchantments);
