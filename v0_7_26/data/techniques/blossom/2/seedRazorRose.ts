import { fragrantVfx } from '../../../vfx/techniques/fragrant';
import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/blossom/seedRazorRose.png';
import { Buff } from '../../../../types/buff';
import { razorBlossom, seedBloom, seedBloomComplete, seedBuffType } from '../blossom';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const razorRose: Buff = {
  vfx: [fragrantVfx],
  name: 'Razor Rose Seed',
  icon: icon,
  canStack: true,
  stats: undefined,
  buffType: seedBuffType,
  tooltip:
    'At the start of the next round, it blooms to gain {buffSelf.amount} of {buff} per stack. Then, remove all stacks.',
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: razorBlossom,
      amount: {
        value: 5,
        stat: undefined,
        scaling: 'stacks',
        upgradeKey: 'stacks',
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
    showSingleInstance: false,
  },
};

export const seedRazorRose: Technique = {
  name: 'Seed Razor Rose',
  icon: icon,
  type: 'blossom',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'buffSelf',
      buff: razorRose,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', razorBlossom.name, 2),
  },
};
