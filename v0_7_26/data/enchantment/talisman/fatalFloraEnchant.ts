import { expectedPowerPerMuscle } from '../../../types';
import { TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getScaledStat } from '../../../util/entityUtils';
import { fatalFlora } from '../../techniques/blossom/blossom';

export const fatalFloraEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities
      .filter((e) => e === 'resplendent' || e === 'incandescent' || e === 'transcendent')
      .map(
        (rarity): TalismanEnchantment => ({
          kind: `fatalFlora_${realm}_${rarity}`,
          realm: realm,
          rarity: rarity,
          itemKind: 'talisman',
          name: 'Fatal Flora',
          combatStats: {
            power: Math.floor(
              getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
                (0.02 + rarities.indexOf(rarity) * 0.002),
            ),
          },
          buffs: [
            {
              buff: fatalFlora,
              buffStacks: {
                value: rarities.indexOf(rarity),
                stat: undefined,
              },
            },
          ],
        }),
      ),
);
