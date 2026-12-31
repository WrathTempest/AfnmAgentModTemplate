import { Technique } from '../../../../types';
import { fragrantBlossom, seedBuffType, sovereignBlossom, witheringBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/VerdantSurge.png';

import { createUpgradeMapStepped } from '../../mastery/createUpgradeMap';

export const verdantSurge: Technique = {
  name: 'Verdant Surge',
  icon: icon,
  type: 'blossom',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  tooltip: `Gain {[0].amount} of <name>Sovereign Blossom</name> and <name>Withering Blossom</name> and <name>Fragrant Blossom</name> per <name>Seed</name> you currently have.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: sovereignBlossom,
      amount: {
        value: 2,
        stat: undefined,
        scaling: seedBuffType,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: witheringBlossom,
      amount: {
        value: 2,
        stat: undefined,
        scaling: seedBuffType,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: fragrantBlossom,
      amount: {
        value: 2,
        stat: undefined,
        scaling: seedBuffType,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createUpgradeMapStepped(
      'stacks',
      'transcendent',
      `Increase <name>Blossom</name> stacks gained per <name>Seed</name> by <num>{change}</num>.`,
      1,
    ),
  },
};
