import { pigment } from '../woodland';
import { washedTerrain } from '../../../../../screens/worldShaping/terrain/paint';
import { fate } from './fate';
import { water } from './water';
import { silkWood } from '../woodland';

import { makeLayer, loadGroves } from './grove';
import type { Surface } from '../../../../../screens/worldShaping/terrain/surfaces';

export const surface = {
  biome: 'fate',
  mapColor: '#c76d47',
  terrain: { plain: 'plain', forest: 'formation', ridge: 'ridge', lake: 'lake' },
  water,
  preload: loadGroves,
  scenery: {
    settlements: {
      pool: '#b9734a',
      veins: ['#ffb965', '#773952', '#fff4c0', '#936047', '#eaa151'],
      trim: '#ac6537',
      stone: ['#56252c', '#924231', '#cb7141', '#eea360', '#ffe193'],
      leaves: '#bf4935',
      herb: 'herbFire',
      pigments: ['#b37049', '#ffc077', '#c86c49'],
      foliage: pigment('rust'),
      soil: [192, 119, 82, 1, 19],
      crimson: true,
      summitTones: [
        [34, 13, 23],
        [121, 50, 42],
        [232, 144, 83],
      ],
    },
    summits: true,
    summitTones: [
      [34, 13, 23],
      [121, 50, 42],
      [232, 144, 83],
    ],
    mist: 0,
    groves: (survey) =>
      makeLayer({
        ...survey,
        cells: survey.cells.map((cell) => ({ ...cell, terrain: 'formation' })),
      }),
    cliff: { tint: [1.03, 0.72, 0.77], mineral: { tint: [0.87, 0.66, 0.71], offset: [24, 8, 10] } },
    woodland: silkWood,
  },
} satisfies Surface;

export const fateLandscape = washedTerrain(surface, fate, {
  stone: '#461e2f',
  wood: '#763a2f',
  bank: '#541b26',
  sun: '#ffb881',
  sharedCrags: true,
});
