import { Technique } from '../../../../types/technique';
import { puppetFlag } from '../weapon';

import icon from '../../../../assets/techniques/weapon/repairPuppet.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const repairPuppets: Technique = {
  name: 'Repair Puppets',
  icon: icon,
  type: 'weapon',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'repair',
      group: puppetFlag,
      rule: 'all',
      amount: {
        value: 2.7,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
