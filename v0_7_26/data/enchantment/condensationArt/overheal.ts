import { CondensationArtEnchantment, realms, rarities } from '../../../types';

export const overhealEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities.map(
      (rarity, rarityIndex): CondensationArtEnchantment => ({
        kind: `overheal_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'condensation_art',
        name: 'Abundant Vitality',
        masteryPoints: realms.indexOf(realm) * 4 + rarities.indexOf(rarity) * 3,
        combatStats: {
          overheal: rarityIndex * 2,
          healingBoost: rarityIndex * 2,
        },
      }),
    ),
);
