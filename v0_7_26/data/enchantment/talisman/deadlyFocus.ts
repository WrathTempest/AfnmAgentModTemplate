import { TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { deadlyFocus } from '../../techniques/fist/deadlyFocus';

export const deadlyFocusEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities
      .filter((e) => e === 'resplendent' || e === 'incandescent' || e === 'transcendent')
      .map(
        (rarity): TalismanEnchantment => ({
          kind: `deadlyFocus_${realm}_${rarity}`,
          realm: realm,
          rarity: rarity,
          itemKind: 'talisman',
          name: 'Deadly Focus',
          combatStats: {},
          buffs: [
            {
              buff: deadlyFocus,
              buffStacks: {
                value:
                  Math.floor(realms.indexOf(realm) / 2) * 2 +
                  Math.ceil(
                    rarity !== 'transcendent'
                      ? rarities.indexOf(rarity) / 3
                      : rarities.indexOf(rarity) / 3 + 1,
                  ),
                stat: undefined,
              },
            },
          ],
        }),
      ),
);
