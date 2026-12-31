import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/blood/internalFocus.png';
import { bloodReinforcement } from '../blood';
import { createStacksUpgradeMap, createUpgradeMapStepped } from '../../mastery/createUpgradeMap';

export const internalFocus: Technique = {
  name: 'Internal Focus',
  icon: icon,
  type: 'blood',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.2,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: bloodReinforcement,
      amount: {
        value: 8,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Internal Focus',
        icon: icon,
        canStack: true,
        stats: {
          protection: {
            value: 30,
            stat: undefined,
            scaling: 'stacks',
            upgradeKey: 'protection',
          },
        },
        stacks: 1,
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', bloodReinforcement.name, 4),
    protection: createUpgradeMapStepped(
      'protection',
      'resplendent',
      'Increase protection by <num>{change}</num>',
      15,
    ),
  },
};
