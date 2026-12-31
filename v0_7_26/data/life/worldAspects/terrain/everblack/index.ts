import { pigment } from '../woodland';
import { riverTerrain } from '../../../../../screens/worldShaping/terrain/paint';
import { everblack } from './everblack';
import { water } from './water';

import { riverReflection } from '../reflection';

import type { Surface } from '../../../../../screens/worldShaping/terrain/surfaces';

export const surface = {
  biome: 'everblack',
  mapColor: '#633642',
  terrain: { plain: 'plain', forest: 'rubyPillar', ridge: 'goldPillar', lake: 'lake' },
  water,

  scenery: {
    settlements: {
      pool: '#704556',
      veins: ['#ae9bff', '#392f61', '#eeeaff', '#4c5866', '#918db3'],
      trim: '#8e3650',
      stone: ['#291622', '#462632', '#7f3549', '#c45765', '#fdab89'],
      leaves: '#9d3b51',
      herb: 'herbStar',
      pigments: ['#694544', '#d24a64', '#a63656'],
      foliage: pigment('char'),
      soil: [117, 79, 75, 1.1, 9],
      obsidian: true,
    },
    cliff: { tint: [0.6, 0.45, 0.55] },

    reflection: riverReflection,
  },
} satisfies Surface;

export const everblackLandscape = riverTerrain(surface, everblack);
