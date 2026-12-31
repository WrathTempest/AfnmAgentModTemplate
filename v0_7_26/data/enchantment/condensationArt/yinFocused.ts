import { CondensationArtEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

export const yinFocusedEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities.map(
      (rarity): CondensationArtEnchantment => ({
        kind: `yinFocused_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'condensation_art',
        name: 'Yin Focused',
        charisma: getClothingCharisma(realm, 0.35 + rarities.indexOf(rarity) * 0.1),
        condenseEfficiency: (realms.indexOf(realm) - 3) * 9 + (rarities.indexOf(rarity) + 1) * 3,
      }),
    ),
);
