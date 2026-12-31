import { Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { bloodCorruption } from '../blood';

import icon from '../../../../assets/techniques/blood/bloodyWave.png';

export const bloodyWave: Technique = {
  vfxPriority: 'featured',
  name: 'Bloody Wave',
  icon: icon,
  type: 'blood',
  realm: 'pillarCreation',
  stanceRestriction: 'finisher',
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.3,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: bloodCorruption.name,
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
