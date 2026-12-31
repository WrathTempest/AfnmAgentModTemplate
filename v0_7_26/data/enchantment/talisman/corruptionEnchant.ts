import { getFlatHealth } from '../../../util/battleLengthToTTK';

import { TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';

import { bloodCorruption } from '../../techniques/blood/blood';

export const corruptionEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities
      .filter((e) => e === 'resplendent' || e === 'incandescent' || e === 'transcendent')
      .map((rarity): TalismanEnchantment => ({
        kind: `bloodCorruption_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'talisman',
        name: 'Expansive Corruption',
        combatStats: {
          maxbarrier: Math.floor(
            getFlatHealth(realm, 'Early') * (0.2 + rarities.indexOf(rarity) * 0.05),
          ),
          barrierMitigation: rarities.indexOf(rarity),
        },
        buffs: [
          {
            buff: bloodCorruption,
            buffStacks: {
              value: rarities.indexOf(rarity) + 1,
              stat: undefined,
            },
          },
        ],
      })),
);
