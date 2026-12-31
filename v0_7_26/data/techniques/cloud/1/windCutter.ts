import { Technique } from '../../../../types/technique';
import { clouds, galeAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/windCutter.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const windCutter: Technique = {
  name: 'Wind Cutter',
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
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
        upgradeKey: 'power',
        multiplier: {
          value: 1 / 2,
          increment: 5,
          additiveEqn: '1',
          stat: undefined,
          scaling: galeAspect.name,
          buff: galeAspect,
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: galeAspect,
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
