import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { expectedPowerPerMuscle } from '../../../types';
import { CondensationArtEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getScaledStat } from '../../../util/entityUtils';

export const dropletBarrierEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities.map((rarity): CondensationArtEnchantment => ({
      kind: `dropletBarrierArt_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'condensation_art',
      name: 'Droplet Surge',
      restoredDroplets: 1,
      combatStats: {
        power: Math.floor(
          getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
            (0.03 + rarities.indexOf(rarity) * 0.02),
        ),
        maxbarrier: Math.floor(
          getFlatHealth(realm, 'Early') * (0.1 + rarities.indexOf(rarity) * 0.025),
        ),
      },
    })),
);
