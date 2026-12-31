import type { BattleBuff } from '../../../../types/battleArt';
import nourishingPetalsIcon from '../../../../assets/battleArts/blossom/nourishingPetals.png';

export const bloomSap: BattleBuff = {
  name: 'Bloom Sap',
  icon: nourishingPetalsIcon,
  school: 'blossom',

  canStack: true,

  targetting: {
    target: 'self',
    named: {
      friends: {
        target: 'selfOrAlly',
        range: 'far',
        count: 1,
        selection: {
          lowest: 'healthPercent',
        },
      },
    },
  },
  intervalEffects: [
    {
      interval: 1,
      effects: [
        {
          kind: 'heal',
          targetting: 'friends',
          amount: { value: 0.02, stat: 'power', scaling: 'stacks' },
        },
      ],
    },
  ],
};
