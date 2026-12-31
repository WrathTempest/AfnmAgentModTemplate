import { fragrantVfx } from '../../../vfx/techniques/fragrant';
import { Technique } from '../../../../types/technique';

import { Buff } from '../../../../types/buff';
import { seedBloom, seedBloomComplete, seedBuffType, toxicBlossom } from '../blossom';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

import icon from '../../../../assets/techniques/blossom/seedToxicRose.png';

const toxicRose: Buff = {
  vfx: [fragrantVfx],
  name: 'Toxic Rose Seed',
  icon: icon,
  canStack: true,
  stats: undefined,
  buffType: seedBuffType,
  tooltip:
    'At the start of the next round, it blooms to gain {buffSelf.amount} of {buff} per stack. Then, remove all stacks.',
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: toxicBlossom,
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
    showSingleInstance: true,
  },
};

export const seedToxicRose: Technique = {
  name: 'Seed Toxic Rose',
  icon: icon,
  type: 'blossom',
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'buffSelf',
      buff: toxicRose,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', toxicBlossom.name, 2),
  },
};
