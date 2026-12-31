import { Technique } from '../../../../types/technique';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/transcendentBlast.png';
import { transcendentFocus } from '../transcendentFocus';
import { createPowerUpgradeMap, createUpgradeMapStepped } from '../../mastery/createUpgradeMap';

export const transcendentBlast: Technique = {
  name: 'Transcendent Blast',
  icon: icon,
  type: 'fist',
  realm: 'coreFormation',
  costs: [
    {
      buff: flow,
      amount: 2,
    },
  ],
  requirements: [
    {
      buff: transcendentFocus,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Transcendent Blast',
        icon: icon,
        canStack: true,
        stats: {
          overcrit: {
            value: 10,
            stat: undefined,
            scaling: 'stacks',
            upgradeKey: 'overcrit',
          },
        },
        stacks: 1,
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 2.2,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    overcrit: createUpgradeMapStepped(
      'overcrit',
      'empowered',
      'Increase overcrit bonus by <num>{change}%</num>',
      5,
    ),
  },
};
