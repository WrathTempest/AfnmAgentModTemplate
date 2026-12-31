import { tigerClawVfx } from '../../../vfx/signatures/tiger-claw';
import { Technique } from '../../../../types';
import { createPowerUpgradeMap, createCostUpgradeMap } from '../../mastery/createUpgradeMap';
import { flow } from '../flow';
import { goldenAura } from '../goldenAura';

import icon from '../../../../assets/techniques/fist/goldenTigerStrike.png';

export const goldenTigerStrike: Technique = {
  vfx: [tigerClawVfx],
  vfxPriority: 'featured',
  name: 'Golden Tiger Strike',
  icon: icon,
  type: 'fist',
  realm: 'pillarCreation',
  maxInstances: 1,
  costs: [
    {
      buff: flow,
      amount: 9,
      upgradeKey: 'cost',
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: goldenAura,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 5.775,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    cost: createCostUpgradeMap('cost', 'empowered', flow.name, -2),
  },
};
