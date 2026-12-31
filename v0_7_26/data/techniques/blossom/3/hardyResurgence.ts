import { Buff, Technique } from '../../../../types';
import { createCostUpgradeMap } from '../../mastery/createUpgradeMap';
import { fragrantBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/hardyResurgence.png';

export const hibernatingFragrantBuff: Buff = {
  name: 'Hibernating Fragrant',
  icon: icon,
  canStack: true,
  stats: undefined,
  priority: 1,
  tooltip:
    'At the start of the round convert all <name>Hibernating Fragrant</name> back into <name>Fragrant Blossom</name>.',
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: fragrantBlossom,
      amount: {
        value: 1,
        stat: undefined,
        scaling: 'stacks',
      },
    },
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const hardyResurgence: Technique = {
  vfxPriority: 'featured',
  name: 'Hardy Resurgence',
  icon: icon,
  type: 'blossom',
  realm: 'qiCondensation',
  stanceRestriction: 'finisher',
  costs: [
    {
      buff: fragrantBlossom,
      amount: 6,
      upgradeKey: 'cost',
    },
  ],
  tooltip: 'Convert all <name>Fragrant Blossom</name> into <name>Hibernating Fragrant</name>.',
  effects: [
    {
      kind: 'convertSelf',
      source: fragrantBlossom,
      target: hibernatingFragrantBuff,
      amount: {
        value: 1,
        stat: undefined,
        scaling: fragrantBlossom.name,
      },
    },
  ],
  upgradeMasteries: {
    cost: createCostUpgradeMap('cost', 'empowered', fragrantBlossom.name, -1),
  },
};
