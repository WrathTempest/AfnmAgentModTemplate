import { coalescenceVfx } from '../../../../vfx/signatures/gapProfiles';
import { Technique } from '../../../../../types';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/none/volatileCoalescence.png';

export const volatileCoalescence: Technique = {
  vfx: [coalescenceVfx],
  name: 'Volatile Coalescence',
  icon,
  type: 'none',
  noneType: 'Celadon Flame',
  realm: 'pillarCreation',
  dropletCost: 2,
  tooltip:
    'Deal {damage.amount} damage, scaling with toxicity (dealing maximum damage at full toxicity). Then cleanse <num>50%</num> of your max toxicity.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 10,
        stat: 'power',
        eqn: 'toxicity/maxtoxicity',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'cleanseToxicity',
      amount: {
        value: 0.5,
        stat: 'maxtoxicity',
      },
    },
  ],
  upgradeMasteries: {
    damage: createPowerUpgradeMap('damage', 'resplendent'),
  },
};
