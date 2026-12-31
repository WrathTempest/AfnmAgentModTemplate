import { Technique } from '../../../../types';
import {
  createPowerUpgradeMap,
  createStacksInflictedUpgradeMap,
} from '../../mastery/createUpgradeMap';

import icon from '../../../../assets/techniques/fist/exposeMeridian.png';

export const exposeMeridian: Technique = {
  name: 'Expose Meridian',
  displayName: 'Seal Meridian (3rd)',
  icon: icon,
  type: 'fist',
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.55,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Sealed Meridian (3rd)',
        icon: icon,
        canStack: true,
        type: 'fist',
        buffType: 'Sealed Meridian',
        stats: {
          vulnerability: {
            value: 15,
            stat: undefined,
          },
          weakness: {
            value: 15,
            stat: undefined,
          },
        },
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksInflictedUpgradeMap('stacks', 'empowered', 'Sealed Meridian (3rd)', 1),
  },
};
