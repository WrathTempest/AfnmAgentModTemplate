import { Technique } from '../../../../types/technique';
import { clouds, monsoonAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/headwind.png';
import { createUpgradeMapSimple } from '../../mastery/createUpgradeMap';

export const headwind: Technique = {
  name: 'Headwind',
  icon: icon,
  type: 'cloud',
  realm: 'coreFormation',
  stanceRestriction: 'opener',
  costs: [
    {
      buff: clouds,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Distracting Headwind',
        icon: icon,
        canStack: false,
        type: 'cloud',
        stats: {
          weakness: {
            value: 30,
            stat: undefined,
            upgradeKey: 'powerDebuff',
          },
        },
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Crushing Headwind',
        icon: icon,
        canStack: false,
        type: 'cloud',
        stats: {
          vulnerability: {
            value: 30,
            stat: undefined,
            upgradeKey: 'defenseDebuff',
          },
        },
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: monsoonAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    powerDebuff: createUpgradeMapSimple(
      'powerDebuff',
      'empowered',
      `Increase weakness by <num>{change}%</num>.`,
      false,
      {
        mundane: 2,
        qitouched: 4,
        empowered: 6,
        resplendent: 8,
        incandescent: 10,
        transcendent: 12,
      },
      (value: number) => Math.floor(value),
    ),
    defenseDebuff: createUpgradeMapSimple(
      'defenseDebuff',
      'empowered',
      `Increase vulnerability by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: 5,
        resplendent: 10,
        incandescent: 15,
        transcendent: 20,
      },
      (value: number) => Math.floor(value),
    ),
  },
};
