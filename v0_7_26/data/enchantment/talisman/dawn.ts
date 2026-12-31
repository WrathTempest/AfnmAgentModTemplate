import { TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getScaledStat } from '../../../util/entityUtils';
import { sunlight } from '../../techniques/celestial/celestial';

export const dawnEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities
      .filter((e) => e === 'resplendent' || e === 'incandescent' || e === 'transcendent')
      .map(
        (rarity): TalismanEnchantment => ({
          kind: `dawn_${realm}_${rarity}`,
          realm: realm,
          rarity: rarity,
          itemKind: 'talisman',
          name: 'Dawn',
          combatStats: {
            power: Math.floor(
              getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
                (0.02 + rarities.indexOf(rarity) * 0.02),
            ),
          },
          buffs: [
            {
              buff: sunlight,
              buffStacks: {
                value: Math.ceil(rarities.indexOf(rarity) / 3),
                stat: undefined,
              },
            },
          ],
        }),
      ),
);
