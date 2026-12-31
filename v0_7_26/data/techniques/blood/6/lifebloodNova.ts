import { lifebloodNovaVfx } from '../../../vfx/signatures/lifeblood-nova';
import { Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { bloodCorruption } from '../blood';

import icon from '../../../../assets/techniques/blood/LifebloodNova.png';
import { bloodEcho } from '../bloodEcho';

export const lifebloodNova: Technique = {
  vfx: [lifebloodNovaVfx],
  name: 'Lifeblood Nova',
  icon: icon,
  type: 'blood',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.04,
        stat: 'power',
        scaling: bloodEcho.name,
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
