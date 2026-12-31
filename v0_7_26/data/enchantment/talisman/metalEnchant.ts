import { EnchantmentMap, TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { metalShard } from '../../techniques/weapon/weapon';

export const metallicEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities
      .filter((e) => e === 'resplendent' || e === 'incandescent' || e === 'transcendent')
      .map(
        (rarity): TalismanEnchantment => ({
          kind: `metallic_${realm}_${rarity}`,
          realm: realm,
          rarity: rarity,
          itemKind: 'talisman',
          name: 'Metallic',
          combatStats: {},
          buffs: [
            {
              buff: metalShard,
              buffStacks: {
                value: realms.indexOf(realm) * 2 + rarities.indexOf(rarity),
                stat: undefined,
              },
            },
          ],
        }),
      ),
);

export const talismanmetallicEnchantmentMap: EnchantmentMap<TalismanEnchantment> =
  createEnchantmentMap(metallicEnchantments);
