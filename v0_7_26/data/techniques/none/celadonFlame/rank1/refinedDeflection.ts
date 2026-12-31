import { Technique } from '../../../../../types';

import icon from '../../../../../assets/techniques/none/refinedDeflection.png';
import { createBarrierUpgradeMap } from '../../../mastery/createUpgradeMap';

export const refinedDeflection: Technique = {
  name: 'Refined Deflection',
  icon,
  type: 'none',
  noneType: 'Celadon Flame',
  realm: 'qiCondensation',
  tooltip:
    'Gain up to {barrier.amount} barrier based on current toxicity, gaining maximum barrier when Toxicity is full.',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 3,
        stat: 'power',
        eqn: 'toxicity/maxtoxicity',
        upgradeKey: 'barrier',
      },
    },
  ],
  upgradeMasteries: {
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
  },
};
