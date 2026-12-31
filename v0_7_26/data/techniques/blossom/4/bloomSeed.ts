import { fragrantVfx } from '../../../vfx/techniques/fragrant';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import {
  fragrantBlossom,
  radiantBlossom,
  seedBloom,
  seedBloomComplete,
  seedBuffType,
  toxicBlossom,
} from '../blossom';

import icon from '../../../../assets/techniques/blossom/bloomSeed.png';
import { createStacksUpgradeMap, createCostUpgradeMap } from '../../mastery/createUpgradeMap';

const bloomSeedBuff: Buff = {
  vfx: [fragrantVfx],
  name: 'Bloom Seed',
  icon: icon,
  canStack: true,
  stats: undefined,
  buffType: seedBuffType,
  tooltip:
    'At the start of the next round, it blooms to gain {[0].amount} of {[0].buff} and {[1].amount} of {[1].buff} per stack. Then, remove all stacks.',
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: radiantBlossom,
      amount: {
        value: 4,
        stat: undefined,
        scaling: 'stacks',
        upgradeKey: 'razor',
      },
    },
    {
      kind: 'buffSelf',
      buff: toxicBlossom,
      amount: {
        value: 4,
        stat: undefined,
        scaling: 'stacks',
        upgradeKey: 'iron',
      },
    },
    {
      kind: 'trigger',
      triggerKey: seedBloom,
      amount: { value: 1, stat: undefined, scaling: 'stacks' },
    },
    {
      kind: 'trigger',
      triggerKey: seedBloomComplete,
      amount: { value: 1, stat: undefined },
    },
    { kind: 'negate' },
  ],
  stacks: 1,
  combatImage: {
    position: 'arc',
    image: icon,
    baseScale: 0.3,
    stacksScale: 0.15,
    showSingleInstance: true,
  },
};

export const bloomSeed: Technique = {
  name: 'Bloom Seed',
  icon: icon,
  type: 'blossom',
  realm: 'coreFormation',
  costs: [
    {
      buff: fragrantBlossom,
      amount: 5,
      upgradeKey: 'cost',
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: bloomSeedBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    razor: createStacksUpgradeMap('razor', 'empowered', radiantBlossom.name, 1),
    iron: createStacksUpgradeMap('iron', 'empowered', toxicBlossom.name, 1),
    cost: createCostUpgradeMap('cost', 'empowered', fragrantBlossom.name, -1),
  },
};
