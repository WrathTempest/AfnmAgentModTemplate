import { Technique } from '../../../../../types';
import { shadowSickness } from '../../../../mine/shadowSickness';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/none/corruptionWave.png';

export const corruptionWave: Technique = {
  name: 'Corruption Wave',
  icon: icon,
  type: 'none',
  noneType: 'Shadow',
  maxInstances: 1,
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Shadow Corruption',
        icon: icon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 4,
            stat: undefined,
            scaling: 'stacks',
            upgradeKey: 'defense',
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
        scaling: shadowSickness.name,
      },
    },
  ],
  upgradeMasteries: {
    defensePower: createUpgradeMapSimple(
      'defense',
      'resplendent',
      `Increase vulnerability by a further <num>{change}%</num> per stack.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 1,
        incandescent: 2,
        transcendent: 3,
      },
      (value: number) => Math.floor(value),
    ),
  },
};
