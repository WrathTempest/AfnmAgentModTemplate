import { Technique } from '../../../../types';

import icon from '../../../../assets/techniques/fist/MeridianWounding.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const meridianWounding: Technique = {
  name: 'Meridian Wounding',
  icon: icon,
  type: 'fist',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'modifyBuffGroup',
      onTarget: true,
      group: 'Sealed Meridian',
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', 'Sealed Meridian', 1),
  },
};
