import { Buff, Technique } from '../../../../../types';
import { fragrantVfx } from '../../../../vfx/techniques/fragrant';
import { radiantBlossom, seedBloom, seedBloomComplete, seedBuffType } from '../../blossom';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blossom/seedRadiantRose.png';

export const radiantRoseSeed: Buff = {
  vfx: [fragrantVfx],
  name: 'Radiant Rose Seed',
  icon,
  canStack: true,
  stats: undefined,
  buffType: seedBuffType,
  tooltip:
    'At the start of the next round, it blooms to gain {buffSelf.amount} of {buff} per stack. Then, remove all stacks.',
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: radiantBlossom,
      amount: { value: 5, stat: undefined, scaling: 'stacks', upgradeKey: 'stacks' },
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

export const seedRadiantRose: Technique = {
  name: 'Seed Radiant Rose',
  icon,
  type: 'blossom',
  realm: 'qiCondensation',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: radiantRoseSeed,
      amount: { value: 1, stat: undefined },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', radiantBlossom.name, 2),
  },
};
