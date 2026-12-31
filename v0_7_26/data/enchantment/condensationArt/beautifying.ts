import { CondensationArtEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

export const beautifyingEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities.map(
      (rarity): CondensationArtEnchantment => ({
        kind: `beautifying_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'condensation_art',
        name: 'Beautifying',
        charisma: getClothingCharisma(realm, 0.45 + rarities.indexOf(rarity) * 0.15),
      }),
    ),
);
