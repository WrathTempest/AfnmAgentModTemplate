import { expectedPowerPerMuscle } from '../../../types';
import { EnchantmentMap, TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getScaledStat } from '../../../util/entityUtils';
import { clouds } from '../../techniques/cloud/cloud';

export const cloudEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities
      .filter((e) => e === 'resplendent' || e === 'incandescent' || e === 'transcendent')
      .map(
        (rarity): TalismanEnchantment => ({
          kind: `cloud_${realm}_${rarity}`,
          realm: realm,
          rarity: rarity,
          itemKind: 'talisman',
          name: 'Stormcalling',
          combatStats: {
            power: Math.floor(
              getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
                (0.02 + rarities.indexOf(rarity) * 0.002),
            ),
          },
          buffs: [
            {
              buff: clouds,
              buffStacks: {
                value: rarities.indexOf(rarity) + 3,
                stat: undefined,
              },
            },
          ],
        }),
      ),
);

export const talismancloudEnchantmentMap: EnchantmentMap<TalismanEnchantment> =
  createEnchantmentMap(cloudEnchantments);
