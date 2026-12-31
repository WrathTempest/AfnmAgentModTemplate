import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { expectedPowerPerMuscle } from '../../../types';
import { CondensationArtEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getScaledStat } from '../../../util/entityUtils';

export const barrierBleedEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities.map((rarity): CondensationArtEnchantment => ({
      kind: `barrierBleedArt_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'condensation_art',
      name: 'Seeping Barrier',
      combatStats: {
        barrierBleed: 5,
        barrierMitigation: rarities.indexOf(rarity) * 3,
        maxbarrier: Math.floor(
          getFlatHealth(realm, 'Early') * (0.1 + rarities.indexOf(rarity) * 0.025),
        ),
        power: Math.floor(
          getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
            (0.01 + rarities.indexOf(rarity) * 0.005),
        ),
      },
    })),
);
