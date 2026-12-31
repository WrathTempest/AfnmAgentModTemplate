import { Technique } from '../../../../types/technique';
import { aspectType, clouds } from '../cloud';

import icon from '../../../../assets/techniques/cloud/buildingStorm.png';
import { flag } from '../../../../util/flag';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const buildingStorm: Technique = {
  name: 'Building Storm',
  icon: icon,
  type: 'cloud',
  realm: 'bodyForging',
  tooltip:
    'Gain {[0].amount} of <name>Clouds</name> for every unique <name>Storm Aspect</name> you have.',
  effects: [
    {
      kind: 'buffSelf',
      buff: clouds,
      amount: {
        value: 2,
        stat: undefined,
        eqn: 'unique_' + flag(aspectType),
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', clouds.name, 1),
  },
};
