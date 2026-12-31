import { Blessing } from '../../../types/mysticalRegion';
import { tr } from '../../../util/translation';

import muIcon from '../../../assets/blessing/mu.png';
import manifestationIcon from '../../../assets/blessing/muManifestation.png';

export const muBlessing: Blessing = {
  buff: {
    name: 'Mu',
    displayName: tr('Mu', {}, 'blessing'),
    icon: muIcon,
    canStack: false,
    stats: undefined,
    onRoundEffects: [
      {
        kind: 'buffSelf',
        buff: {
          name: 'Mu Manifestation',
          icon: manifestationIcon,
          canStack: true,
          stats: undefined,
          onRoundEffects: [
            {
              kind: 'damage',
              amount: {
                value: 0.125,
                stat: 'power',
                scaling: 'stacks',
              },
            },
          ],
          stacks: 1,
          combatImage: {
            position: 'arc',
            image: manifestationIcon,
            baseScale: 0.5,
          },
        },
        amount: {
          value: 1,
          stat: undefined,
        },
      },
    ],
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
  restriction: 'custom',
};
