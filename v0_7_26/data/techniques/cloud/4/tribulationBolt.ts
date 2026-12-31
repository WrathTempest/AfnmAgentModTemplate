import { Technique, TechniqueEffect } from '../../../../types/technique';
import { thunderAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/tribulationBolt.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { tribulationVfx } from '../../../vfx/signatures/tribulation';

export const tribulationBolt: Technique = {
  vfx: [tribulationVfx],
  name: 'Tribulation Bolt',
  icon: icon,
  type: 'cloud',
  dropletCost: 2,
  realm: 'coreFormation',
  tooltip:
    'Deal {[0].amount} damage, repeating again for every <num>10</num> <name>Thunder</name> you have, up to <num>90</num> <name>Thunder</name> (Max <num>10</num> hits). Each hit deals <num>10%</num> more damage than the previous.<br/><br/>Then gain <num>10</num> stacks of <name>Thunder</name>.',
  effects: [
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((e): TechniqueEffect => ({
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: thunderAspect,
        count: e * 10,
        mode: 'more',
      },
      amount: {
        value: 1.6 * Math.pow(1.1, e),
        stat: 'power',
        upgradeKey: 'power',
      },
    })),
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      amount: {
        value: 10,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
