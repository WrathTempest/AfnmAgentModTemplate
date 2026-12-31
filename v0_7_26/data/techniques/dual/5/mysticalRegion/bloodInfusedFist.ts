import { bloodClawVfx } from '../../../../vfx/signatures/tiger-claw';
import { Technique } from '../../../../../types';
import { bloodCorruption } from '../../../blood/blood';
import { flow } from '../../../fist/flow';
import { createPowerUpgradeMap, createCostUpgradeMap } from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/dual/bloodInfusedFist.png';
import { goldenAura } from '../../../fist/goldenAura';

export const bloodInfusedFist: Technique = {
  vfx: [bloodClawVfx],
  name: 'Blood Infused Fist',
  icon: icon,
  type: ['fist', 'blood'],
  realm: 'pillarCreation',
  maxInstances: 1,
  requirements: [
    {
      buff: bloodCorruption,
      amount: 15,
    },
  ],
  costs: [
    {
      buff: flow,
      amount: 4,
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
        value: 5.75,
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
