import { Buff, Technique } from '../../../../../types';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { metalFragment, metalShard, temperedTrigger } from '../../weapon';
import forgeShavingsIconAsset from '../../../../../assets/techniques/weapon/ForgeShavings.png';

const shavingBuff: Buff = {
  name: 'Forge Shavings',
  icon: forgeShavingsIconAsset,
  canStack: true,
  stats: undefined,
  stacks: 1,
  type: 'weapon',
  tooltip: `Whenever you <name>Temper</name> your <name>Dancing Weapons</name> gain {buffSelf.amount} of {buffSelf.buff}.<br>At the end of each round lose a stack.`,
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: temperedTrigger,
      effects: [
        {
          kind: 'buffSelf',
          buff: metalFragment,
          amount: {
            value: 2,
            stat: undefined,
            upgradeKey: 'fragStacks',
          },
        },
      ],
    },
  ],
};

export const forgeShavings: Technique = {
  name: 'Forge Shavings',
  icon: forgeShavingsIconAsset,
  type: 'weapon',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  costs: [
    {
      buff: metalShard,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: shavingBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', shavingBuff.name, 1),
    fragStacks: createStacksUpgradeMap('fragStacks', 'resplendent', metalFragment.name, 2),
  },
};
