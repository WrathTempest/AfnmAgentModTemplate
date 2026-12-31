import { pigment } from '../woodland';
import { riverTerrain } from '../../../../../screens/worldShaping/terrain/paint';
import { tempering } from './tempering';
import { water } from './water';

import { riverReflection } from '../reflection';

import type { Surface } from '../../../../../screens/worldShaping/terrain/surfaces';

export const surface = {
  biome: 'tempering',
  mapColor: '#a29381',
  terrain: { plain: 'plain', forest: 'temperingSeam', ridge: 'temperingIron', lake: 'lake' },
  water,

  scenery: {
    settlements: {
      pool: '#547786',
      veins: ['#ffce65', '#633c29', '#fff4c3', '#706247', '#cc9954'],
      trim: '#526970',
      stone: ['#292936', '#49454c', '#70665e', '#af9484', '#f3d3b0'],
      leaves: '#c18a3b',
      herb: 'herbJade',
      pigments: ['#99806b', '#e8aa68', '#528c88'],
      foliage: pigment('copper'),
      soil: [158, 149, 132, 0.93, 13],
      iron: true,
    },
    cliff: { tint: [0.76, 0.8, 0.88] },

    reflection: riverReflection,
  },
} satisfies Surface;

export const temperingLandscape = riverTerrain(surface, tempering);
