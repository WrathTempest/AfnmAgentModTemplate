import { CondensationArtEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getMountSpeed } from '../../../util/getMountSpeed';

export const hastedQiEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities.map(
      (rarity): CondensationArtEnchantment => ({
        kind: `hastedQi_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'condensation_art',
        name: 'Hasted Qi',
        condenseEfficiency: (realms.indexOf(realm) - 3) * 8 + (rarities.indexOf(rarity) + 1) * 4,
        speed: getMountSpeed(realm, 'Early', 0.1 + rarities.indexOf(rarity) * 0.05),
      }),
    ),
);
