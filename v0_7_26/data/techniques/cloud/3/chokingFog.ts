import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { clouds, mistAspect } from '../cloud';

import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

import icon from '../../../../assets/techniques/cloud/chokingFog.png';

const chokingFogBuff: Buff = {
  name: 'Choking Fog',
  icon: icon,
  type: 'cloud',
  canStack: true,
  stats: {},
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.12,
        stat: 'power',
        upgradeKey: 'power',
        scaling: 'stacks',
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: {
        value: -0.3,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const chokingFog: Technique = {
  name: 'Choking Fog',
  icon: icon,
  type: 'cloud',
  realm: 'qiCondensation',
  costs: [
    {
      buff: clouds,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffTarget',
      buff: chokingFogBuff,
      amount: {
        value: 1,
        stat: undefined,
        multiplier: {
          value: 1 / 4,
          increment: 3,
          additiveEqn: '1',
          stat: undefined,
          scaling: mistAspect.name,
          buff: mistAspect,
        },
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
  },
};
