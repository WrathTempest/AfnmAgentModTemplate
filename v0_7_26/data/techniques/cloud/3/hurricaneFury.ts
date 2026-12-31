import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { clouds, galeAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/hurricaneFury.png';
import { createUpgradeMapSimple } from '../../mastery/createUpgradeMap';

const hurricaneFuryBuff: Buff = {
  name: 'Hurricane Fury',
  icon: icon,
  canStack: true,
  type: 'cloud',
  stats: {
    power: {
      value: 0.13,
      stat: 'power',
      scaling: 'stacks',
      upgradeKey: 'power',
    },
    critchance: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'crit',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const hurricaneFury: Technique = {
  name: 'Hurricane Fury',
  icon: icon,
  type: 'cloud',
  realm: 'qiCondensation',
  stanceRestriction: 'opener',
  costs: [
    {
      buff: clouds,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: hurricaneFuryBuff,
      amount: {
        value: 1,
        stat: undefined,
        multiplier: {
          value: 1 / 3,
          increment: 5,
          additiveEqn: '1',
          stat: undefined,
          scaling: galeAspect.name,
          buff: galeAspect,
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: galeAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    powerBuff: createUpgradeMapSimple(
      'power',
      'empowered',
      `Increase power buff by <num>{change}%</num>.`,
      false,
      {
        mundane: 0.01,
        qitouched: 0.02,
        empowered: 0.03,
        resplendent: 0.04,
        incandescent: 0.05,
        transcendent: 0.06,
      },
      (value: number) => Math.floor(value * 100),
    ),
    critBuff: createUpgradeMapSimple(
      'crit',
      'empowered',
      `Increase critical chance buff by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: 1,
        transcendent: 1,
      },
    ),
  },
};
