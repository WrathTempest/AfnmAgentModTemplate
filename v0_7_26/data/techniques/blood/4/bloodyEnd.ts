import { Technique } from '../../../../types/technique';
import { bloodCorruption, bloodReinforcement } from '../blood';

import icon from '../../../../assets/techniques/blood/bloodyEnd.png';
import { createMaxIncreaseUpgradeMap, createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const bloodyEnd: Technique = {
  name: 'Bloody End',
  icon: icon,
  type: 'blood',
  realm: 'coreFormation',
  dropletCost: 1,
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.15,
        stat: 'maxhp',
        upgradeKey: 'hpCost',
      },
      damageType: 'true',
    },
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodReinforcement,
      amount: {
        value: 1,
        stat: undefined,
        scaling: bloodCorruption.name,
        max: {
          value: 25,
          stat: undefined,
          upgradeKey: 'max',
        },
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    max: createMaxIncreaseUpgradeMap('max', 'empowered', bloodReinforcement.name, 15),
  },
};
