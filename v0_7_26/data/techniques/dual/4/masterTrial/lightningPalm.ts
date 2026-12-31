import { Technique } from '../../../../../types/technique';

import icon from '../../../../../assets/techniques/dual/lightningPalm.png';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';
import { clouds, thunderAspect } from '../../../cloud/cloud';
import { flow } from '../../../fist/flow';

export const lightningPalm: Technique = {
  name: 'Lightning Palm',
  icon: icon,
  type: ['fist', 'cloud'],
  realm: 'coreFormation',
  costs: [
    {
      buff: clouds,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 4,
        stat: 'power',
        upgradeKey: 'bonusPower',
      },
    },
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 1,
        stat: undefined,
        multiplier: {
          value: 1 / 6,
          increment: 3,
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
      },
    },
  ],
  upgradeMasteries: {
    bonusPower: createPowerUpgradeMap('bonusPower', 'empowered'),
  },
};
