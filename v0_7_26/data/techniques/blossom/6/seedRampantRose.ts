import { fragrantVfx } from '../../../vfx/techniques/fragrant';
import { Technique } from '../../../../types/technique';

import { Buff } from '../../../../types/buff';
import {
  fatalFlora,
  fragrantBlossom,
  seedBloom,
  seedBloomComplete,
  seedBuffType,
} from '../blossom';

import icon from '../../../../assets/techniques/blossom/RampantRoseSeed.png';

export const rampantRose: Buff = {
  vfx: [fragrantVfx],
  name: 'Rampant Rose Seed',
  icon: icon,
  canStack: true,
  stats: undefined,
  buffType: seedBuffType,
  tooltip:
    'At the start of the next round, it blooms to gain {buffSelf.amount} of {buff} per stack. Then, remove all stacks.',
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: fatalFlora,
      amount: {
        value: 2,
        stat: undefined,
        scaling: 'stacks',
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

export const seedRampantRose: Technique = {
  vfxPriority: 'featured',
  name: 'Seed Rampant Rose',
  icon: icon,
  type: 'blossom',
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: fragrantBlossom,
      amount: 8,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: rampantRose,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
