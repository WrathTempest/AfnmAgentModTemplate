import { CondensationArtEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';

export const massiveDropletEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities
      .filter((e) => e === 'resplendent' || e === 'incandescent' || e === 'transcendent')
      .map(
        (rarity): CondensationArtEnchantment => ({
          kind: `massiveDroplet_${realm}_${rarity}`,
          realm: realm,
          rarity: rarity,
          itemKind: 'condensation_art',
          name: 'Unending Droplet',
          maxDroplets:
            (realms.indexOf(realm) - 3) * 3 + Math.floor(rarities.indexOf(rarity) / 2) + 1,
          condenseEfficiency: -60,
          restoredDroplets: 1,
        }),
      ),
);
