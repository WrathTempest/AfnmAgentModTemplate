import { Technique } from '../../../../../types';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/none/toxicExpulsion.png';

export const toxicExpulsion: Technique = {
  name: 'Toxic Expulsion',
  icon,
  type: 'none',
  noneType: 'Celadon Flame',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Toxic Expulsion',
        icon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 15,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'cleanseToxicity',
      amount: {
        value: 0.05,
        stat: 'maxtoxicity',
        upgradeKey: 'toxicity',
      },
    },
  ],
  upgradeMasteries: {
    toxicity: createUpgradeMapSimple(
      'toxicity',
      'empowered',
      `Increase toxicity cleansed by <num>{change}%</num>.`,
      false,
      {
        mundane: 0.01,
        qitouched: 0.02,
        empowered: 0.03,
        resplendent: 0.04,
        incandescent: 0.05,
        transcendent: 0.06,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};
