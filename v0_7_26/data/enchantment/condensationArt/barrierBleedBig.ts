import { getFlatHealth } from '../../../util/battleLengthToTTK';

import { CondensationArtEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';

export const barrierBleedBigEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities.map((rarity): CondensationArtEnchantment => ({
      kind: `barrierBleedBigArt_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'condensation_art',
      name: 'Redirected Barrier',
      restoredDroplets: 1,
      combatStats: {
        barrierBleed: 15,
        barrierMitigation: rarities.indexOf(rarity) * 4,
        barrierBoost: rarities.indexOf(rarity) * 2,
        maxbarrier: Math.floor(
          getFlatHealth(realm, 'Early') * (0.1 + rarities.indexOf(rarity) * 0.025),
        ),
      },
    })),
);
