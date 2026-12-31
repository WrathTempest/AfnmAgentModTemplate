import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getScaledStat } from '../../../util/entityUtils';

export const dropletBarrierEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities.map((rarity): TalismanEnchantment => ({
      kind: `dropletBarrierTalisman_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'talisman',
      name: 'Deflecting Qi',
      combatStats: {
        maxbarrier: Math.floor(
          getFlatHealth(realm, 'Early') * (0.25 + rarities.indexOf(rarity) * 0.075),
        ),
        power: -Math.floor(
          getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
            (0.07 - rarities.indexOf(rarity) * 0.01),
        ),
      },
      restoredDroplets: 1,
    })),
);
