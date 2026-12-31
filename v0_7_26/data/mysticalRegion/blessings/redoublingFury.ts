import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/redoublingFury.png';

export const redoublingFuryBlessing: Blessing = {
  buff: {
    name: 'Redoubling Fury',
    icon: icon,
    canStack: true,
    stats: {
      power: {
        value: 0.05,
        stat: 'power',
        scaling: 'stacks',
        max: {
          value: 10,
          stat: 'power',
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
