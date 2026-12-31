import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getScaledStat } from '../../../util/entityUtils';

export const barrierEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities.map((rarity): TalismanEnchantment => ({
      kind: `barrierTalisman_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'talisman',
      name: 'Enveloping Barrier',
      combatStats: {
        maxbarrier: Math.floor(
          getFlatHealth(realm, 'Early') * (0.2 + rarities.indexOf(rarity) * 0.05),
        ),
        barrierMitigation: (rarities.indexOf(rarity) + 1) * 2,
        power: -Math.floor(
          getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
            (0.075 + rarities.indexOf(rarity) * 0.035),
        ),
      },
    })),
);
