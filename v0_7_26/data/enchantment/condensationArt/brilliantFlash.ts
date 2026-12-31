import { CondensationArtEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { getMountSpeed } from '../../../util/getMountSpeed';

export const brilliantFlashEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities.map(
      (rarity): CondensationArtEnchantment => ({
        kind: `brilliantFlash_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'condensation_art',
        name: 'Brilliant Flash',
        charisma: getClothingCharisma(realm, 0.35 + rarities.indexOf(rarity) * 0.1),
        speed: getMountSpeed(realm, 'Early', 0.09 + rarities.indexOf(rarity) * 0.04),
      }),
    ),
);
