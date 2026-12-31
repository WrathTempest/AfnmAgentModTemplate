import { fragrantVfx } from '../../../vfx/techniques/fragrant';
import { Technique } from '../../../../types/technique';

import { Buff } from '../../../../types/buff';
import { fragrantBlossom, seedBloom, seedBloomComplete, seedBuffType } from '../blossom';

import icon from '../../../../assets/techniques/blossom/seedFragrantRose.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

const fragrantRose: Buff = {
  vfx: [fragrantVfx],
  name: 'Fragrant Rose Seed',
  icon: icon,
  canStack: true,
  stats: undefined,
  buffType: seedBuffType,
  tooltip:
    'At the start of the next round, it blooms to gain {buffSelf.amount} of {buff} per stack. Then, remove all stacks.',
  onRoundStartEffects: [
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
    {
      kind: 'buffSelf',
      buff: fragrantBlossom,
      amount: {
        value: 8,
        stat: undefined,
        scaling: 'stacks',
        upgradeKey: 'stacks',
      },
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

export const seedFragrantRose: Technique = {
  name: 'Seed Fragrant Rose',
  icon: icon,
  type: 'blossom',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'buffSelf',
      buff: fragrantRose,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', fragrantBlossom.name, 3),
  },
};
