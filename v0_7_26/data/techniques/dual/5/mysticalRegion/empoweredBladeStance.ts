import { Technique } from '../../../../../types';
import { deadlyFocus } from '../../../fist/deadlyFocus';
import { magnetizedMetal } from '../../../weapon/weapon';

import icon from '../../../../../assets/techniques/dual/empoweredBladeStance.png';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';

export const empoweredBladeStance: Technique = {
  name: 'Empowered Blade Stance',
  icon: icon,
  type: ['fist', 'weapon'],
  realm: 'pillarCreation',
  maxInstances: 1,
  costs: [
    {
      buff: magnetizedMetal,
      amount: 1,
    },
    {
      buff: deadlyFocus,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Empowered Blade Stance',
        icon: icon,
        canStack: true,
        stats: {
          power: {
            value: 0.3,
            stat: 'power',
          },
          fistBoost: {
            value: 20,
            stat: undefined,
          },
          weaponBoost: {
            value: 20,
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
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Empowered Blade Stance', 1),
  },
};
