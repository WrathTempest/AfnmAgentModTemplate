import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { EnchantmentMap, TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';

export const recklessEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities.map((rarity): TalismanEnchantment => ({
      kind: `reckless_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'talisman',
      name: 'Reckless',
      combatStats: {
        maxhp: -Math.floor(getFlatHealth(realm, 'Early') * 0.3),
        defense: -getClothingDefense(realm, 0.5),
        power: Math.floor(
          getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
            (0.075 + rarities.indexOf(rarity) * 0.045),
        ),
      },
    })),
);

export const talismanRecklessEnchantmentMap: EnchantmentMap<TalismanEnchantment> =
  createEnchantmentMap(recklessEnchantments);
