import { customTerrain } from '../../../../../screens/worldShaping/terrain/paint';
import { enlightenment, preloadSky } from './enlightenment';
import { water } from './current';

import { riverReflection } from '../reflection';
import { terrain } from './layout';
import type { Surface } from '../../../../../screens/worldShaping/terrain/surfaces';

export const surface = {
  biome: 'enlightenment',
  mapColor: '#e1cc7f',
  terrain,
  water,
  preload: preloadSky,
  scenery: {
    settlements: {
      pool: '#52aeaf',
      veins: ['#62ebde', '#1e6269', '#e3fffb', '#608153', '#b3c579'],
      trim: '#c28930',
      leaves: '#9da350',
      herb: 'herbFire',
      pigments: ['#c0ad70', '#ffcab5', '#98ddd4'],
      soil: [198, 182, 148, 0.82, 12],
      floating: true,
    },
    drop: true,

    reflection: riverReflection,
  },
} satisfies Surface;

export const enlightenmentLandscape = customTerrain(surface, (world, art) =>
  enlightenment(world, art),
);
