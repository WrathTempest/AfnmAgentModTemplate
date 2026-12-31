import { Buff, Technique } from '../../../../../types';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { flow } from '../../flow';
import iconAsset from '../../../../../assets/techniques/fist/FlowState.png';

const stanceBuff: Buff = {
  name: 'Flow State',
  icon: iconAsset,
  canStack: true,
  stats: undefined,
  tooltip:
    'Each time you use a <name>Fist</name> technique, gain {buffSelf.amount} of {buffSelf.buff}. After each technique lose a stack.',
  afterTechniqueEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'use.fist',
      effects: [
        {
          kind: 'buffSelf',
          buff: flow,
          amount: {
            value: 1,
            stat: undefined,
            upgradeKey: 'flowStacks',
          },
        },
      ],
    },
  ],
  stacks: 1,
  type: 'fist',
};

export const flowState: Technique = {
  name: 'Flow State',
  icon: iconAsset,
  type: 'fist',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.65,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: stanceBuff,
      amount: {
        value: 1,
        stat: undefined,
        multiplyByStanceLength: true,
      },
    },
  ],
  disableCrystalDrop: true,
  upgradeMasteries: {
    rippleStacks: createStacksUpgradeMap('flowStacks', 'resplendent', flow.name, 2),
  },
};
