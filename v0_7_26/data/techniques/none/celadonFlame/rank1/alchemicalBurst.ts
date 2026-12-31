import { Technique } from '../../../../../types';
import { createBarrierUpgradeMap, createDamageUpgradeMap } from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/none/alchemicalBurst.png';

export const alchemicalBurst: Technique = {
  name: 'Alchemical Burst',
  icon,
  type: 'none',
  noneType: 'Celadon Flame',
  realm: 'qiCondensation',
  toxicityCost: 25,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.5,
        stat: 'power',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 1.5,
        stat: 'power',
        upgradeKey: 'barrier',
      },
    },
  ],
  upgradeMasteries: {
    damage: createDamageUpgradeMap('damage', 'empowered'),
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
  },
};
