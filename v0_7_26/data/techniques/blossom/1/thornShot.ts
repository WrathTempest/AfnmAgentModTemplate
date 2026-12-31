import { Technique } from '../../../../types/technique';
import { overgrowthBonus, razorBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/thornShot.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const thornShot: Technique = {
  name: 'Thorn Shot',
  icon: icon,
  type: 'blossom',
  realm: 'bodyForging',
  tooltip:
    'Gain {[0].amount} of {buff} and deal {[1].amount} damage per {buff}. Damage is increased by <num>50%</num> if you have <num>90</num> stacks of {buff}.',
  effects: [
    {
      kind: 'buffSelf',
      buff: razorBlossom,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'razor',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.135,
        stat: 'power',
        upgradeKey: 'power',
        scaling: razorBlossom.name,
        eqn: overgrowthBonus(razorBlossom.name),
      },
    },
  ],
  upgradeMasteries: {
    razor: createStacksUpgradeMap('razor', 'empowered', razorBlossom.name, 1),
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
