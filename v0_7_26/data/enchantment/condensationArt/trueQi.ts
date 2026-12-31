import { CondensationArtEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realmScaling, realms } from '../../../types/realm';

export const trueQiEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities.map(
      (rarity): CondensationArtEnchantment => ({
        kind: `trueQi_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'condensation_art',
        name: 'True Qi',
        masteryPoints: realms.indexOf(realm) * 3 + rarities.indexOf(rarity) * 2,
        condenseEfficiency: (realms.indexOf(realm) - 3) * 4 + (rarities.indexOf(rarity) + 1) * 3,
        qiAbsorption: realmScaling[realm] * (20 + rarities.indexOf(rarity) * 10),
      }),
    ),
);
