import { rendingVfx } from '../../../vfx/signatures/gapProfiles';
import { Technique } from '../../../../types/technique';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/rendingClaw.png';
import { createPowerUpgradeMap, createCostUpgradeMap } from '../../mastery/createUpgradeMap';

export const rendingClaw: Technique = {
  vfx: [rendingVfx],
  vfxPriority: 'featured',
  name: 'Rending Claw',
  icon: icon,
  type: 'fist',
  realm: 'qiCondensation',
  stanceRestriction: 'finisher',
  costs: [
    {
      buff: flow,
      amount: 10,
      upgradeKey: 'cost',
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 6.25,
        stat: 'power',
        upgradeKey: 'power',
      },
      statChanges: {
        overcrit: {
          value: 50,
          stat: undefined,
        },
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    cost: createCostUpgradeMap('cost', 'empowered', flow.name, -2),
  },
};
