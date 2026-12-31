import { Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { clouds, mistAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/soothingMist.png';

export const soothingMist: Technique = {
  name: 'Soothing Mist',
  icon: icon,
  type: 'cloud',
  realm: 'bodyForging',
  costs: [
    {
      buff: clouds,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.24,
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
    {
      kind: 'buffSelf',
      buff: mistAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
