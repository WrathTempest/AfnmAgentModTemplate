import { pigment } from '../woodland';
import { riverTerrain } from '../../../../../screens/worldShaping/terrain/paint';
import { sunderedSky } from './sunderedSky';
import { water } from './water';

import { riverReflection } from '../reflection';

import type { Surface } from '../../../../../screens/worldShaping/terrain/surfaces';

export const surface = {
  biome: 'sunderedSky',
  mapColor: '#57568f',
  terrain: { plain: 'openSky', forest: 'ruinStone', ridge: 'ruinCourt', lake: 'openSky' },
  water,

  scenery: {
    settlements: {
      pool: '#695d8b',
      veins: ['#a9bdff', '#394274', '#eff3ff', '#5e6073', '#a2a6ce'],
      trim: '#52567d',
      stone: ['#49415b', '#766b7a', '#bca9ac', '#e5cfca', '#ffefcb'],
      leaves: '#9f91c2',
      herb: 'herbStar',
      pigments: ['#817585', '#d6bcf7', '#7371bb'],
      foliage: pigment('silver'),
      soil: [116, 114, 130, 1.2, 8],
      nightSky: true,
    },
    motionThreshold: 44,
    drop: true,
    cliff: { tint: [0.89, 0.83, 0.81], night: 1 },

    reflection: riverReflection,
  },
} satisfies Surface;

export const sunderedSkyLandscape = riverTerrain(surface, sunderedSky);
