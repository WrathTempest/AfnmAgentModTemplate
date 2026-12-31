import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { clouds, thunderAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/ragingTempest.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

const staticChargeBuff: Buff = {
  name: 'Static Charge',
  icon: icon,
  type: 'cloud',
  canStack: true,
  stats: undefined,
  tooltip:
    'Each time you deal damage to an enemies health, gain a stack. At <num>9</num> stacks, discharge into {triggered.[1].amount} of {triggered.[1].buff} and {triggered.[2].amount} of {triggered.[2].buff}, then remove all stacks.',
  triggeredBuffEffects: [
    {
      trigger: 'damageHp',
      effects: [
        {
          kind: 'add',
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'buffSelf',
          condition: {
            kind: 'buff',
            buff: 'self',
            count: 9,
            mode: 'more',
          },
          buff: clouds,
          amount: {
            value: 12,
            stat: undefined,
            upgradeKey: 'clouds',
          },
        },
        {
          kind: 'buffSelf',
          condition: {
            kind: 'buff',
            buff: 'self',
            count: 9,
            mode: 'more',
          },
          buff: thunderAspect,
          amount: {
            value: 3,
            stat: undefined,
          },
        },
        {
          kind: 'negate',
          condition: {
            kind: 'buff',
            buff: 'self',
            count: 9,
            mode: 'more',
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const staticCharge: Technique = {
  name: 'Static Charge',
  icon: icon,
  type: 'cloud',
  realm: 'pillarCreation',
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: staticChargeBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    clouds: createStacksUpgradeMap('clouds', 'empowered', clouds.name, 5),
  },
};
