import { Technique } from '../../../../types/technique';
import { clouds, thunderAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/megavolt.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const megavolt: Technique = {
  name: 'Megavolt',
  icon: icon,
  type: 'cloud',
  realm: 'qiCondensation',
  stanceRestriction: 'finisher',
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
        value: 1.12,
        stat: 'power',
        upgradeKey: 'power',
        multiplier: {
          value: 1 / 2,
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
        value: 4,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
