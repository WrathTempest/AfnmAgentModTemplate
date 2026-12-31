import { CondensationArtEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realmScaling, realms } from '../../../types/realm';

export const greaterStorageEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities.map(
      (rarity): CondensationArtEnchantment => ({
        kind: `greaterStorage_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'condensation_art',
        name: 'Greater Storage',
        maxDroplets: (realms.indexOf(realm) - 2) * 3 + rarities.indexOf(rarity) + 1,
        condenseEfficiency: (realms.indexOf(realm) - 3) * 6 + (rarities.indexOf(rarity) + 1) * 3,
        qiAbsorption: realmScaling[realm] * (20 + rarities.indexOf(rarity) * 10),
      }),
    ),
);
