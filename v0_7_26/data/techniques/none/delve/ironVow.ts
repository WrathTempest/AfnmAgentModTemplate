import { Technique } from '../../../../types';
import iconAsset from '../../../../assets/techniques/soul/IronVow.png';

export const ironVow: Technique = {
  name: 'Iron Vow',
  icon: iconAsset,
  type: 'none',
  noneType: 'Soul',
  realm: 'lifeFlourishing',
  dropletCost: 5,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Iron Vow',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        tooltip:
          'If you would fall to <num>0</num> or less health, instead restore to <num>25%</num> of your max health and become immune to all damage except <name>True Damage</name> until the end of the round. Then, remove this buff.',
        endurePercent: 0.25,
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
      targeting: 'party',
    },
  ],
};
