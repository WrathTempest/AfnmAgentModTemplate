import { pigment } from '../woodland';
import { washedTerrain } from '../../../../../screens/worldShaping/terrain/paint';
import { illusion } from './illusion';
import { water } from './water';
import { silverWood } from '../woodland';

import type { Surface } from '../../../../../screens/worldShaping/terrain/surfaces';

export const surface = {
  biome: 'illusion',
  mapColor: '#bda1d7',
  terrain: { plain: 'plain', forest: 'crystal', ridge: 'crystal', lake: 'mirror' },
  water,

  scenery: {
    settlements: {
      pool: '#887cbe',
      veins: ['#d69aff', '#533d75', '#ffefff', '#665583', '#cc93cf'],
      trim: '#895c86',
      stone: ['#493958', '#756194', '#a997c0', '#d2c4ed', '#f9eafb'],
      leaves: '#b790c6',
      herb: 'herbStar',
      pigments: ['#9a80ae', '#e4b2fc', '#bbadf7'],
      foliage: pigment('silver'),
      soil: [181, 163, 192, 1.06, 9],
      crystal: true,
      summitTones: [
        [34, 25, 58],
        [106, 86, 145],
        [221, 213, 248],
      ],
    },
    summits: true,
    summitTones: [
      [34, 25, 58],
      [106, 86, 145],
      [221, 213, 248],
    ],
    cliff: { tint: [0.94, 0.88, 1.1], mineral: { tint: [0.94, 0.9, 1.01], offset: [5, 4, 8] } },
    woodland: silverWood,
    reflection: { color: [108, 168, 241], strength: 2 },
  },
} satisfies Surface;

export const illusionLandscape = washedTerrain(surface, illusion, {
  stone: '#54406c',
  wood: '#735082',
  bank: '#804e77',
  sun: '#fff4ce',
  sharedCrags: true,
});
