import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { clouds, mistAspect } from '../cloud';

import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

import icon from '../../../../assets/techniques/cloud/lingeringSpiritDew.png';

const lingeringSpiritDewBuff: Buff = {
  name: 'Lingering Spirit Dew',
  icon: icon,
  type: 'cloud',
  canStack: true,
  stats: {},
  afterTechniqueEffects: [
    {
      kind: 'heal',
      amount: {
        value: 0.024,
        stat: 'power',
        upgradeKey: 'power',
        multiplier: {
          value: 1 / 4,
          increment: 4,
          additiveEqn: '1',
          stat: undefined,
          scaling: mistAspect.name,
          buff: mistAspect,
        },
      },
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

export const lingeringSpiritDew: Technique = {
  name: 'Lingering Spirit Dew',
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
      buff: lingeringSpiritDewBuff,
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
        value: 2,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'resplendent', lingeringSpiritDewBuff.name, 1),
  },
};
