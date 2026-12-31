import { rippleState } from '../../../vfx/states/combatStates';
import { Technique } from '../../../../types';
import { createUpgradeMapSimple } from '../../mastery/createUpgradeMap';
import { rippleForce } from '../rippleForce';

import icon from '../../../../assets/techniques/fist/trueRippleStance.png';

export const trueRippleStance: Technique = {
  name: 'True Ripple Stance',
  displayName: 'Ten Thousand Ripples',
  icon: icon,
  type: 'fist',
  realm: 'pillarCreation',
  dropletCost: 3,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'True Ripple Stance',
        displayName: 'Ten Thousand Ripples',
        icon: icon,
        childBuffs: [{ condition: '1', buff: rippleForce }],
        vfxState: rippleState,
        canStack: false,
        stats: {
          power: {
            value: 0.05,
            stat: 'power',
            scaling: rippleForce.name,
            upgradeKey: 'buffPower',
            max: {
              value: 3,
              stat: 'power',
            },
          },
        },
        type: 'fist',
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    buffPower: createUpgradeMapSimple(
      'buffPower',
      'resplendent',
      `Increase power buff by a further <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.01,
        incandescent: 0.02,
        transcendent: 0.03,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};
