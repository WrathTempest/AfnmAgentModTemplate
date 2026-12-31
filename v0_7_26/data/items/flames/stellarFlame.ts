import { FlameItem } from '../../../types/item';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

import icon from '../../../assets/item/flame/stellarFlame.png';

export const stellarFlame: FlameItem = {
  kind: 'flame',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 1,
      control: 0.35,
      intensity: 0.35,
    },
    'flame',
  ),
  buffs: [
    {
      buff: {
        name: 'Stellar Flame',
        icon: icon,
        canStack: false,
        stats: undefined,
        effects: [],
        onFusion: [
          {
            kind: 'createBuff',
            buff: {
              name: 'Burn Impurities',
              icon: icon,
              canStack: true,
              stats: {
                control: {
                  value: 0.05,
                  stat: 'control',
                  scaling: 'stacks',
                  max: {
                    value: 0.5,
                    stat: 'control',
                  },
                },
              },
              effects: [],
              onFusion: [],
              onRefine: [
                {
                  kind: 'negate',
                },
              ],
              stacks: 1,
              displayLocation: 'perfectionRight',
            },
            stacks: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        onRefine: [
          {
            kind: 'createBuff',
            buff: {
              name: 'Burn Resistance',
              icon: icon,
              canStack: true,
              stats: {
                intensity: {
                  value: 0.05,
                  stat: 'intensity',
                  scaling: 'stacks',
                  max: {
                    value: 0.5,
                    stat: 'intensity',
                  },
                },
              },
              effects: [],
              onFusion: [
                {
                  kind: 'negate',
                },
              ],
              onRefine: [],
              stacks: 1,
              displayLocation: 'completionRight',
            },
            stacks: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
        displayLocation: 'none',
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Stellar Flame',
  description:
    'A crafting flame purified from stellar fire of a fallen star. Something in its essence burns at the very reality it touches, a phenomenon a skilled crafter can utilize to excise even the minutest of impurities.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  valueTier: 0,
};
