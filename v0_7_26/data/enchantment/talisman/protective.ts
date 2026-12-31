import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { EnchantmentMap, TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';

export const turtleEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities.map((rarity): TalismanEnchantment => ({
      kind: `turtle_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'talisman',
      name: 'Turtle',
      combatStats: {
        maxhp: Math.floor(getFlatHealth(realm, 'Early') * (0.1 + rarities.indexOf(rarity) * 0.025)),
        defense: getClothingDefense(realm, 0.4 + rarities.indexOf(rarity) * 0.075),
        power: -Math.floor(
          getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
            (0.075 + rarities.indexOf(rarity) * 0.035),
        ),
      },
    })),
);

export const talismanTurtleEnchantmentMap: EnchantmentMap<TalismanEnchantment> =
  createEnchantmentMap(turtleEnchantments);
