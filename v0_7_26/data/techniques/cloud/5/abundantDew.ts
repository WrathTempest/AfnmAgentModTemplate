import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { clouds, mistAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/abundantDew.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

const abundantDewBuff: Buff = {
  name: 'Abundant Dew',
  icon: icon,
  type: 'cloud',
  canStack: true,
  stats: undefined,
  tooltip:
    'Each time you heal while at full health, gain <num>1</num> stack of {buff}. At the end of each round lose a stack.',
  triggeredBuffEffects: [
    {
      trigger: 'overHeal',
      effects: [
        {
          kind: 'buffSelf',
          buff: mistAspect,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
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
};

export const abundantDew: Technique = {
  name: 'Abundant Dew',
  icon: icon,
  type: 'cloud',
  realm: 'pillarCreation',
  costs: [
    {
      buff: clouds,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: abundantDewBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: mistAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', abundantDewBuff.name, 1),
  },
};
