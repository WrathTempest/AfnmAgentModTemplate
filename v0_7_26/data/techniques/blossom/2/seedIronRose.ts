import { fragrantVfx } from '../../../vfx/techniques/fragrant';
import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/blossom/seedIronRose.png';
import { Buff } from '../../../../types/buff';
import { ironBlossom, seedBloom, seedBloomComplete, seedBuffType } from '../blossom';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

const ironRose: Buff = {
  vfx: [fragrantVfx],
  name: 'Iron Rose Seed',
  icon: icon,
  canStack: true,
  stats: undefined,
  buffType: seedBuffType,
  tooltip:
    'At the start of the next round, it blooms to gain {buffSelf.amount} of {buff} per stack. Then, remove all stacks.',
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: ironBlossom,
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

export const seedIronRose: Technique = {
  name: 'Seed Iron Rose',
  icon: icon,
  type: 'blossom',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'buffSelf',
      buff: ironRose,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', ironBlossom.name, 2),
  },
};
