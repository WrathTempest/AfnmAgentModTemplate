import { Technique } from '../../../../../types';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/none/ElixirConfluence.png';

export const elixirConfluence: Technique = {
  name: 'Elixir Confluence',
  icon,
  type: 'none',
  noneType: 'Celadon Flame',
  realm: 'lifeFlourishing',
  toxicityCost: 50,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Elixir Confluence',
        icon,
        canStack: true,
        statsTooltip: '<name>Power</name>: {power} per unique active <name>Pill</name> buff.',
        stats: {
          power: {
            value: 0.2,
            stat: 'power',
            eqn: 'unique_Pill',
          },
        },
        tooltip: 'At the end of each round lose a stack.',
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'duration',
      },
    },
  ],
  upgradeMasteries: {
    duration: createStacksUpgradeMap('duration', 'incandescent', 'Elixir Confluence', 1),
  },
};
