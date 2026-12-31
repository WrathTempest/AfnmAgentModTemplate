import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/regeneratingShield.png';

export const regeneratingShieldBlessing: Blessing = {
  buff: {
    name: 'Regenerating Shield',
    icon: icon,
    canStack: false,
    stats: undefined,
    beforeTechniqueEffects: [
      {
        kind: 'barrier',
        amount: {
          value: 0.01,
          stat: 'maxbarrier',
        },
      },
    ],
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
};
