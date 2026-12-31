import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/redoublingArmour.png';

export const redoublingArmourBlessing: Blessing = {
  buff: {
    name: 'Redoubling Armour',
    icon: icon,
    canStack: true,
    stats: {
      protection: {
        value: 5,
        stat: undefined,
        scaling: 'stacks',
        max: {
          value: 100,
          stat: undefined,
        },
      },
    },
    onRoundEffects: [
      {
        kind: 'add',
        amount: {
          value: 1,
          stat: undefined,
        },
      },
    ],
    stacks: 1,
  },
  stacks: 1,
  rarity: 'qitouched',
  restriction: 'enemy',
};
