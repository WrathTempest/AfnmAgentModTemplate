import { getFlatHealth } from '../../../util/battleLengthToTTK';

import { TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';

import { moonlight, sunlight } from '../../techniques/celestial/celestial';

export const eclipticEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities
      .filter((e) => e === 'incandescent' || e === 'transcendent')
      .map((rarity): TalismanEnchantment => ({
        kind: `ecliptic_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'talisman',
        name: 'Ecliptic',
        combatStats: {
          maxbarrier: Math.floor(
            getFlatHealth(realm, 'Early') * (0.2 + rarities.indexOf(rarity) * 0.05),
          ),
        },
        buffs: [
          {
            buff: sunlight,
            buffStacks: {
              value: rarity === 'transcendent' ? 2 : 1,
              stat: undefined,
            },
          },
          {
            buff: moonlight,
            buffStacks: {
              value: rarity === 'transcendent' ? 2 : 1,
              stat: undefined,
            },
          },
        ],
      })),
);
