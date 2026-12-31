import { EnchantmentMap, TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getScaledStat } from '../../../util/entityUtils';
import { moonlight } from '../../techniques/celestial/celestial';

export const twilightEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities
      .filter((e) => e === 'resplendent' || e === 'incandescent' || e === 'transcendent')
      .map(
        (rarity): TalismanEnchantment => ({
          kind: `twilight_${realm}_${rarity}`,
          realm: realm,
          rarity: rarity,
          itemKind: 'talisman',
          name: 'Twilight',
          combatStats: {
            power: Math.floor(
              getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
                (0.02 + rarities.indexOf(rarity) * 0.02),
            ),
          },
          buffs: [
            {
              buff: moonlight,
              buffStacks: {
                value: Math.ceil(rarities.indexOf(rarity) / 3),
                stat: undefined,
              },
            },
          ],
        }),
      ),
);

export const talismantwilightEnchantmentMap: EnchantmentMap<TalismanEnchantment> =
  createEnchantmentMap(twilightEnchantments);
