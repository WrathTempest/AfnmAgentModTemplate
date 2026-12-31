import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { metalShard } from '../weapon';

import icon from '../../../../assets/techniques/weapon/createWeakpoint.png';
import {
  createPowerUpgradeMap,
  createStacksUpgradeMap,
  createUpgradeMapSimple,
} from '../../mastery/createUpgradeMap';

export const weakpoint: Buff = {
  name: 'Weakpoint',
  icon: icon,
  canStack: true,
  type: 'weapon',
  stats: {
    vulnerability: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'debuff',
    },
  },
  stacks: 1,
};

export const createWeakpoint: Technique = {
  name: 'Create Weakpoint',
  icon: icon,
  type: 'weapon',
  realm: 'bodyForging',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.72,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffTarget',
      buff: weakpoint,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', metalShard.name, 1),
    debuff: createUpgradeMapSimple(
      'debuff',
      'resplendent',
      `Increase vulnerability by a further <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 1,
        incandescent: 2,
        transcendent: 3,
      },
      (value: number) => Math.floor(value),
    ),
  },
};
