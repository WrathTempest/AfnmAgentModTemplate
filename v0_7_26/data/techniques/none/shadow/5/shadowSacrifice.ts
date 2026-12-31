import { Technique } from '../../../../../types';
import { shadowSickness } from '../../../../mine/shadowSickness';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/none/shadowSacrifice.png';

export const shadowSacrifice: Technique = {
  name: 'Shadow Sacrifice',
  icon: icon,
  type: 'none',
  noneType: 'Shadow',
  stanceRestriction: 'opener',
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.05,
        stat: 'maxhp',
        scaling: shadowSickness.name,
        upgradeKey: 'heal',
      },
    },
    {
      kind: 'buffSelf',
      buff: shadowSickness,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    heal: createUpgradeMapSimple(
      'heal',
      'resplendent',
      `Increase healing by <num>{change}%</num>.`,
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
