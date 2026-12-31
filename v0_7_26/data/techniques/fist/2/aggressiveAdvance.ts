import { Technique } from '../../../../types/technique';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/aggressiveAdvance.png';
import { createStacksUpgradeMap, createUpgradeMapStepped } from '../../mastery/createUpgradeMap';
import { Buff } from '../../../../types';

export const blindingCharge: Buff = {
  name: 'Blinding Charge',
  icon: icon,
  canStack: true,
  stats: {
    protection: {
      value: 30,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'protection',
    },
    weakness: {
      value: 50,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const aggressiveAdvance: Technique = {
  name: 'Aggressive Advance',
  displayName: 'Blinding Charge',
  icon: icon,
  type: 'fist',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'buffSelf',
      buff: blindingCharge,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'advanceStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', flow.name, 3),
    advanceStacks: createStacksUpgradeMap('advanceStacks', 'incandescent', blindingCharge.name, 1),
    protection: createUpgradeMapStepped(
      'protection',
      'empowered',
      'Increase protection bonus by <num>{change}</num>',
      10,
    ),
  },
};
