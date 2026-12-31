import { CondensationArtEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realmScaling, realms } from '../../../types/realm';

export const yangFocusedEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities.map(
      (rarity): CondensationArtEnchantment => ({
        kind: `yangFocused_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'condensation_art',
        name: 'Yang Focused',
        condenseEfficiency: (realms.indexOf(realm) - 3) * 9 + (rarities.indexOf(rarity) + 1) * 3,
        qiAbsorption: realmScaling[realm] * (20 + rarities.indexOf(rarity) * 10),
      }),
    ),
);
