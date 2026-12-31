import { Buff, Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import engineIcon from '../../../../assets/techniques/buffs/FeedtheFlame.png';
import emberIcon from '../../../../assets/item/flame/bifangFlame.png';

const bifangEmber: Buff = {
  name: 'Bifang Ember',
  icon: emberIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'Once you have <num>5</num> stacks, the next time you deal damage amplify it by <num>100%</num> and remove all stacks.',
  techniqueAmplifierEffects: [
    {
      trigger: {
        kind: 'buff',
        buff: 'self',
        mode: 'more',
        count: 5,
      },
      amplifier: {
        stat: undefined,
        value: 2,
      },
      appliesTo: ['damage'],
      effects: [
        {
          kind: 'negate',
        },
      ],
    },
  ],
};

export const feedTheFlame: Technique = {
  name: 'Feed the Flame',
  icon: engineIcon,
  type: 'none',
  noneType: 'Soul',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Feed the Flame',
        icon: engineIcon,
        canStack: true,
        stats: undefined,
        stacks: 1,
        afterTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: bifangEmber,
            amount: {
              value: 1,
              stat: undefined,
            },
            targeting: 'party',
          },
        ],
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Feed the Flame', 1),
  },
};
