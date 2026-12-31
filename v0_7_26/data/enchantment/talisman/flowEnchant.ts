import { EnchantmentMap, TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { flow } from '../../techniques/fist/flow';
import { tr } from '../../../util/translation';

export const flowEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities
      .filter((e) => e === 'resplendent' || e === 'incandescent' || e === 'transcendent')
      .map(
        (rarity): TalismanEnchantment => ({
          kind: `flow_${realm}_${rarity}`,
          realm: realm,
          rarity: rarity,
          itemKind: 'talisman',
          name: 'Flowing',
          displayName: tr('Flowing', {}, 'enchantment'),
          combatStats: {},
          buffs: [
            {
              buff: flow,
              buffStacks: {
                value: realms.indexOf(realm) + rarities.indexOf(rarity),
                stat: undefined,
              },
            },
          ],
        }),
      ),
);

export const talismanFlowEnchantmentMap: EnchantmentMap<TalismanEnchantment> =
  createEnchantmentMap(flowEnchantments);
