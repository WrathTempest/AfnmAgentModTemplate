import { vorpalState } from '../../../vfx/states/combatStates';
import { Technique } from '../../../../types';
import { createStacksUpgradeMap, createUpgradeMapSimple } from '../../mastery/createUpgradeMap';
import { magnetizedMetal } from '../weapon';
import icon from '../../../../assets/techniques/weapon/vorpalFlux.png';

export const vorpalFlux: Technique = {
  name: 'Vorpal Flux',
  icon: icon,
  type: 'weapon',
  realm: 'pillarCreation',
  costs: [
    {
      buff: magnetizedMetal,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        vfxState: vorpalState,
        name: 'Vorpal Flux',
        icon: icon,
        canStack: true,
        stats: {
          power: {
            value: 0.13,
            stat: 'power',
            upgradeKey: 'powerBuff',
          },
          damageBoost: {
            value: 15,
            stat: undefined,
            upgradeKey: 'damageBoost',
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
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Vorpal Flux', 1),
    powerBuff: createUpgradeMapSimple(
      'powerBuff',
      'empowered',
      `Increase power buff by a further <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: 0.01,
        empowered: 0.02,
        resplendent: 0.03,
        incandescent: 0.04,
        transcendent: 0.05,
      },
      (value: number) => Math.floor(value * 100),
    ),
    damageBoost: createUpgradeMapSimple(
      'damageBoost',
      'empowered',
      `Increase damage boost by a further <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: 1,
        empowered: 2,
        resplendent: 3,
        incandescent: 4,
        transcendent: 5,
      },
      (value: number) => Math.floor(value),
    ),
  },
};
