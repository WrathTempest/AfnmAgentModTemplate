import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { clouds, thunderAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/cracklingShield.png';

import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

const shockedDebuff: Buff = {
  name: 'Shocked',
  icon: icon,
  type: 'cloud',
  canStack: true,
  stats: {
    weakness: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: {
        value: -0.5,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const cracklingShieldBuff: Buff = {
  name: 'Crackling Shield',
  icon: icon,
  type: 'cloud',
  canStack: true,
  stats: undefined,
  tooltip:
    'When you are attacked, consume a stack to reduce the damage by <num>30%</num> and inflict <name>Shocked</name>.',
  damageInterceptorEffects: [
    {
      damageModifier: {
        kind: 'reduce',
        percent: 30,
      },
      effects: [
        {
          kind: 'buffTarget',
          buff: shockedDebuff,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'add',
          amount: {
            value: -1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const cracklingShield: Technique = {
  name: 'Crackling Shield',
  icon: icon,
  type: 'cloud',
  realm: 'meridianOpening',
  costs: [
    {
      buff: clouds,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: cracklingShieldBuff,
      amount: {
        value: 1,
        stat: undefined,
        multiplier: {
          value: 1 / 3,
          increment: 1,
          additiveEqn: '1',
          stat: undefined,
          scaling: thunderAspect.name,
          buff: thunderAspect,
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'thunderStacks',
      },
    },
  ],
  upgradeMasteries: {
    thunderStacks: createStacksUpgradeMap('thunderStacks', 'empowered', thunderAspect.name, 1),
  },
};
