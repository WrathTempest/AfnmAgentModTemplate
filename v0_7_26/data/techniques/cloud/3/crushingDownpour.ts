import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { clouds, monsoonAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/crushingDownpour.png';
import {
  createStacksInflictedUpgradeMap,
  createUpgradeMapStepped,
} from '../../mastery/createUpgradeMap';

const crushingDownpourBuff: Buff = {
  name: 'Crushing Downpour',
  icon: icon,
  canStack: true,
  type: 'cloud',
  stats: {
    vulnerability: {
      value: 20,
      stat: undefined,
      upgradeKey: 'vulnerability',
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
};

export const crushingDownpour: Technique = {
  name: 'Crushing Downpour',
  icon: icon,
  type: 'cloud',
  realm: 'qiCondensation',
  costs: [
    {
      buff: clouds,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffTarget',
      buff: crushingDownpourBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: monsoonAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksInflictedUpgradeMap('stacks', 'resplendent', 'Crushing Downpour', 1),
    vulnerability: createUpgradeMapStepped(
      'vulnerability',
      'incandescent',
      'Increase vulnerability by <num>{change}%</num>',
      10,
      false,
    ),
  },
};
