import { expectedPowerPerMuscle } from '../../../types';
import { CondensationArtEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getScaledStat } from '../../../util/entityUtils';

export const dropletBoostEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities.map(
      (rarity): CondensationArtEnchantment => ({
        kind: `dropletBoostArt_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'condensation_art',
        name: 'Qi Blasting',
        restoredDroplets: 1,
        combatStats: {
          power: Math.floor(
            getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
              (0.02 + rarities.indexOf(rarity) * 0.01),
          ),
          damageBoost: rarities.indexOf(rarity) * 2,
        },
      }),
    ),
);
