import { EnchantmentMap, TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getScaledStat } from '../../../util/entityUtils';

export const empoweringEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities.map(
      (rarity): TalismanEnchantment => ({
        kind: `empowering_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'talisman',
        name: 'Empowering',
        combatStats: {
          power: Math.floor(
            getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
              (0.07 + rarities.indexOf(rarity) * 0.02),
          ),
        },
      }),
    ),
);

export const talismanEmpoweringEnchantmentMap: EnchantmentMap<TalismanEnchantment> =
  createEnchantmentMap(empoweringEnchantments);
