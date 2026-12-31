import { riverTerrain } from '../../../../../screens/worldShaping/terrain/paint';
import { halfmade } from './halfmade';
import { water } from './water';

import { riverReflection } from '../reflection';
import paper from '../../../../../assets/worldShaping/terrain/halfmade/unfinished-grassland.webp';
import { atlasBitmap } from '../../../../../screens/worldShaping/terrain/image';
import type { Surface } from '../../../../../screens/worldShaping/terrain/surfaces';

export const surface = {
  biome: 'halfmade',
  mapColor: '#c7b89c',
  terrain: { plain: 'plain', forest: 'forest', ridge: 'unfinishedScarp', lake: 'lake' },
  water,
  preload: () => atlasBitmap(paper),
  scenery: {
    settlements: {
      pool: '#93965c',
      veins: ['#a8f180', '#345947', '#f6ffe3', '#6c795b', '#b1c882'],
      trim: '#9e7247',
      leaves: '#d7cf92',
      herb: 'herbJade',
      pigments: ['#baa985', '#fff3c2', '#accebd'],
      soil: [179, 167, 139, 0.95, 11],
    },
    cliff: { tint: [1.03, 1.02, 1.02] },

    reflection: riverReflection,
  },
} satisfies Surface;

export const halfmadeLandscape = riverTerrain(surface, halfmade);
