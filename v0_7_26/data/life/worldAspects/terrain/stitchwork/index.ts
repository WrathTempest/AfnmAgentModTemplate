import { pigment } from '../woodland';
import { riverTerrain } from '../../../../../screens/worldShaping/terrain/paint';
import { stitchwork } from './stitchwork';
import { water } from './water';

import { riverReflection } from '../reflection';

import type { Surface } from '../../../../../screens/worldShaping/terrain/surfaces';

export const surface = {
  biome: 'stitchwork',
  mapColor: '#b36d91',
  terrain: { plain: 'plain', forest: 'slateShelf', ridge: 'reformingRidge', lake: 'lake' },
  water,

  scenery: {
    settlements: {
      pool: '#93849d',
      stitched: true,
      veins: ['#ffa0a6', '#753955', '#ffefdb', '#54704e', '#d29385'],
      trim: '#805969',
      stone: ['#453e4a', '#766b79', '#b1a197', '#dacea8', '#fff0c7'],
      leaves: '#cf879e',
      herb: 'herb',
      pigments: ['#987c68', '#ddbcce', '#aba3dd'],
      foliage: pigment('silver'),
      soil: [163, 145, 120, 1.2, 10],
    },
    cliff: { tint: [0.77, 0.76, 0.94] },

    reflection: riverReflection,
  },
} satisfies Surface;

export const stitchworkLandscape = riverTerrain(surface, stitchwork);
