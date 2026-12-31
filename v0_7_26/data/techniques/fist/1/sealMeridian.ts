import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/fist/sealMeridian.png';
import {
  createPowerUpgradeMap,
  createStacksInflictedUpgradeMap,
} from '../../mastery/createUpgradeMap';

export const sealMeridian: Technique = {
  name: 'Seal Meridian',
  displayName: 'Seal Meridian (1st)',
  icon: icon,
  type: 'fist',
  realm: 'bodyForging',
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
        name: 'Sealed Meridian (1st)',
        icon: icon,
        canStack: true,
        type: 'fist',
        buffType: 'Sealed Meridian',
        stats: {
          weakness: {
            value: 15,
            stat: undefined,
          },
          vulnerability: {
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
    stacks: createStacksInflictedUpgradeMap('stacks', 'empowered', 'Sealed Meridian (1st)', 1),
  },
};
