import { Technique } from '../../../../types/technique';
import { clouds, thunderAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/lightningStrike.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const lightningStrike: Technique = {
  name: 'Lightning Strike',
  icon: icon,
  type: 'cloud',
  realm: 'bodyForging',
  costs: [
    {
      buff: clouds,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.05,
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
      kind: 'buffSelf',
      buff: thunderAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
