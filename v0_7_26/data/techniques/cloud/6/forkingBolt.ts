import { Technique } from '../../../../types/technique';
import { clouds, thunderAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/ForkingBolt.png';

import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const forkingBolt: Technique = {
  name: 'Forking Bolt',
  icon: icon,
  type: 'cloud',
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: clouds,
      amount: 4,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.56,
        stat: 'power',
        upgradeKey: 'power',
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
      kind: 'buffTarget',
      buff: {
        name: 'Forking Shock',
        type: 'cloud',
        icon: icon,
        canStack: false,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'damageSelf',
            amount: {
              value: 0.3,
              stat: 'power',
              upgradeKey: 'power',
            },
          },
        ],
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
      kind: 'buffSelf',
      buff: thunderAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
