import { EnchantmentMap, TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { fragrantBlossom } from '../../techniques/blossom/blossom';

const fragrantRarities = rarities.filter(
  (e) => e === 'resplendent' || e === 'incandescent' || e === 'transcendent',
);

export const fragrantEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    fragrantRarities.map(
      (rarity): TalismanEnchantment => ({
        kind: `fragrant_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'talisman',
        name: 'Fragrant',
        combatStats: {},
        buffs: [
          {
            buff: fragrantBlossom,
            buffStacks: {
              value: realms.indexOf(realm) * 2 + fragrantRarities.indexOf(rarity) + 1,
              stat: undefined,
            },
          },
        ],
      }),
    ),
);

export const talismanfragrantEnchantmentMap: EnchantmentMap<TalismanEnchantment> =
  createEnchantmentMap(fragrantEnchantments);
