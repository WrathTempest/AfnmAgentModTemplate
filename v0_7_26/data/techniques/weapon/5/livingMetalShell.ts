import { Technique } from '../../../../types';
import {
  createBarrierUpgradeMap,
  createStacksUpgradeMap,
  createUpgradeMapSimple,
} from '../../mastery/createUpgradeMap';
import { magnetizedMetal } from '../weapon';

import icon from '../../../../assets/techniques/weapon/livingMetalShell.png';

export const livingMetalShell: Technique = {
  name: 'Living Metal Shell',
  icon: icon,
  type: 'weapon',
  realm: 'pillarCreation',
  costs: [
    {
      buff: magnetizedMetal,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.9,
        stat: 'power',
        upgradeKey: 'barrier',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Living Metal Shell',
        icon: icon,
        canStack: true,
        stats: {
          barrierMitigation: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
            max: {
              value: 100,
              stat: undefined,
              upgradeKey: 'barrierMitigation',
            },
          },
          protection: {
            value: 2.5,
            stat: undefined,
            scaling: 'stacks',
            max: {
              value: 50,
              stat: undefined,
              upgradeKey: 'protection',
            },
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
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Living Metal Shell', 1),
    barrierMitigation: createUpgradeMapSimple(
      'barrierMitigation',
      'empowered',
      `Increase barrier effectiveness cap by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: 10,
        empowered: 20,
        resplendent: 30,
        incandescent: 40,
        transcendent: 50,
      },
      (value: number) => value,
    ),
    protection: createUpgradeMapSimple(
      'protection',
      'resplendent',
      `Increase protection cap by <num>{change}</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 10,
        incandescent: 20,
        transcendent: 30,
      },
      (value: number) => value,
    ),
  },
};
