import { pigment } from '../woodland';
import { riverTerrain } from '../../../../../screens/worldShaping/terrain/paint';
import { spectralAir } from './air';
import { water } from './water';

import { riverReflection } from '../reflection';

import type { Surface } from '../../../../../screens/worldShaping/terrain/surfaces';

export const surface = {
  biome: 'spectralAir',
  mapColor: '#71b6ac',
  terrain: { plain: 'plain', forest: 'windWell', ridge: 'windstone', lake: 'lake' },
  water,

  scenery: {
    settlements: {
      pool: '#65b5a3',
      veins: ['#7ce1ff', '#334c76', '#edfcff', '#557778', '#a0ccca'],
      trim: '#347d76',
      stone: ['#4e6066', '#7d9292', '#a7bab0', '#d8dfcc', '#fffadf'],
      leaves: '#5aaba1',
      herb: 'herbTide',
      pigments: ['#8da590', '#e8ddd9', '#72cec4'],
      foliage: pigment('rime'),
      soil: [136, 167, 156, 0.8, 13],
      rime: true,
    },
    motionThreshold: 44,
    cliff: { tint: [0.77, 0.91, 0.97] },

    reflection: riverReflection,
  },
} satisfies Surface;

export const spectralAirLandscape = riverTerrain(surface, spectralAir);
