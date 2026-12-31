import { CondensationArtEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';

export const dropletRegenEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities.map(
      (rarity): CondensationArtEnchantment => ({
        kind: `dropletRegen_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'condensation_art',
        name: 'Combat Core',
        maxDroplets: realms.indexOf(realm) - 8,
        condenseEfficiency: (realms.indexOf(realm) - 3) * 5 + (rarities.indexOf(rarity) + 1) * 3,
        restoredDroplets: rarity === 'transcendent' ? 3 : rarity === 'incandescent' ? 2 : 1,
      }),
    ),
);
