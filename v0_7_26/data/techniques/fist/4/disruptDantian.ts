import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/fist/disruptDantian.png';
import {
  createPowerUpgradeMap,
  createStacksInflictedUpgradeMap,
} from '../../mastery/createUpgradeMap';

export const disruptDantian: Technique = {
  name: 'Disrupt Dantian',
  displayName: 'Seal Meridian (2nd)',
  icon: icon,
  type: 'fist',
  realm: 'coreFormation',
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
        name: 'Sealed Meridian (2nd)',
        icon: icon,
        canStack: true,
        buffType: 'Sealed Meridian',
        type: 'fist',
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
    stacks: createStacksInflictedUpgradeMap('stacks', 'empowered', 'Sealed Meridian (2nd)', 1),
  },
};
