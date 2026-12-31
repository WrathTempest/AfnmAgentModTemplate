import { TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { rippleForce } from '../../techniques/fist/rippleForce';

export const rippleForceEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities
      .filter((e) => e === 'resplendent' || e === 'incandescent' || e === 'transcendent')
      .map(
        (rarity): TalismanEnchantment => ({
          kind: `ripple_${realm}_${rarity}`,
          realm: realm,
          rarity: rarity,
          itemKind: 'talisman',
          name: 'Rippling',
          combatStats: {},
          buffs: [
            {
              buff: rippleForce,
              buffStacks: {
                value: realms.indexOf(realm) + rarities.indexOf(rarity) - 1,
                stat: undefined,
              },
            },
          ],
        }),
      ),
);
