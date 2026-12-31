import { TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getScaledStat } from '../../../util/entityUtils';

export const dropletRestoreEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities.map(
      (rarity): TalismanEnchantment => ({
        kind: `dropletRestoreTalisman_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'talisman',
        name: 'Unrestrained Qi',
        combatStats: {
          critchance: Math.floor((rarities.indexOf(rarity) + 1) * 2),
          critmultiplier: Math.floor(realms.indexOf(realm) * 5 + rarities.indexOf(rarity)),
          power: -Math.floor(
            getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
              (0.15 - rarities.indexOf(rarity) * 0.01),
          ),
        },
        restoredDroplets: 1,
      }),
    ),
);
