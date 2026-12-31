import { Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import iconAsset from '../../../../assets/techniques/soul/Soulweave.png';

export const soulweave: Technique = {
  name: 'Soulweave',
  icon: iconAsset,
  type: 'none',
  noneType: 'Soul',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Soulweave',
        icon: iconAsset,
        canStack: true,
        stats: undefined,
        stacks: 1,
        tooltip:
          'After each technique, averages your and your allies remaining health percentage. At the end of each round lose a stack.',
        afterTechniqueEffects: [
          {
            kind: 'syncPartyHp',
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
      targeting: 'all',
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Soulweave', 1),
  },
};
