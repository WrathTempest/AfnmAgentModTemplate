import { Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { clouds, frostbiteDebuff, mistAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/ChillingShroud.png';

export const chillingShroud: Technique = {
  name: 'Chilling Shroud',
  icon: icon,
  type: 'cloud',
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: clouds,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.16,
        stat: 'power',
        upgradeKey: 'power',
        multiplier: {
          value: 1 / 4,
          increment: 5,
          additiveEqn: '1',
          stat: undefined,
          scaling: mistAspect.name,
          buff: mistAspect,
        },
      },
    },
    {
      kind: 'buffTarget',
      buff: frostbiteDebuff,
      amount: {
        value: 1,
        stat: undefined,
        scaling: mistAspect.name,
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
