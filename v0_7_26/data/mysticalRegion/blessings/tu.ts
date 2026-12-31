import { Blessing } from '../../../types/mysticalRegion';

import tuIcon from '../../../assets/blessing/tu.png';
import shatteredIcon from '../../../assets/blessing/shattered.png';

import tuBg from '../../../assets/blessing/tuBg.png';
import shatteredBg from '../../../assets/blessing/shatteredBg.png';

export const tuBlessing: Blessing = {
  buff: {
    name: 'Tu',
    icon: tuIcon,
    canStack: false,
    stats: {
      protection: {
        value: 50,
        stat: undefined,
      },
    },
    tooltip: 'When less than <num>50%</num> health, replace with {buffSelf.buff}.',
    beforeTechniqueEffects: [
      {
        kind: 'buffSelf',
        condition: {
          kind: 'hp',
          percentage: 50,
          mode: 'less',
        },
        buff: {
          name: 'Shattered',
          icon: shatteredIcon,
          canStack: false,
          stats: {
            vulnerability: {
              value: 20,
              stat: undefined,
            },
          },
          stacks: 1,
          combatImage: {
            position: 'overlay',
            image: shatteredBg,
            baseOpacity: 0.5,
          },
        },
        amount: {
          value: 1,
          stat: undefined,
        },
      },
      {
        kind: 'negate',
        condition: {
          kind: 'hp',
          percentage: 50,
          mode: 'less',
        },
      },
    ],
    stacks: 1,
    combatImage: {
      position: 'overlay',
      image: tuBg,
      baseOpacity: 0.25,
    },
  },
  rarity: 'mundane',
  restriction: 'custom',
  stacks: 1,
};
