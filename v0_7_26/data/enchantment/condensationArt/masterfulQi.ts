import { CondensationArtEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realmScaling, realms } from '../../../types/realm';

export const masterfulQiEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities.map(
      (rarity): CondensationArtEnchantment => ({
        kind: `masterfulQi_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'condensation_art',
        name: 'Masterful Qi',
        masteryPoints: realms.indexOf(realm) * 4 + rarities.indexOf(rarity) * 3,
        qiAbsorption: realmScaling[realm] * (-20 + rarities.indexOf(rarity) * 2),
      }),
    ),
);
