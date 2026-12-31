import { Blessing } from '../../../types/mysticalRegion';
import { tr } from '../../../util/translation';
import icon from '../../../assets/blessing/jin.png';
import hailIcon from '../../../assets/blessing/metalHail.png';

export const jinBlessing: Blessing = {
  buff: {
    name: 'Jin',
    displayName: tr('Jin', {}, 'blessing'),
    icon: icon,
    canStack: false,
    stats: undefined,
    beforeTechniqueEffects: [
      {
        kind: 'buffSelf',
        buff: {
          name: 'Metal Hail',
          icon: hailIcon,
          canStack: true,
          stats: undefined,
          onRoundEffects: [
            {
              kind: 'damage',
              amount: {
                value: 0.4,
                stat: 'power',
                scaling: 'stacks',
              },
            },
            {
              kind: 'negate',
            },
          ],
          stacks: 1,
          combatImage: {
            position: 'scatter',
            image: hailIcon,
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
