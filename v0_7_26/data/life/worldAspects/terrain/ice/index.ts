import { pigment } from '../woodland';
import { riverTerrain } from '../../../../../screens/worldShaping/terrain/paint';
import { ice } from './ice';
import { water } from './water';
import { snowWood } from '../woodland';
import { riverReflection } from '../reflection';
import snow from '../../../../../assets/worldShaping/terrain/ice/snow-bed.webp';
import { atlasBitmap } from '../../../../../screens/worldShaping/terrain/image';
import type { Surface } from '../../../../../screens/worldShaping/terrain/surfaces';

export const surface = {
  biome: 'iceFields',
  mapColor: '#aed6e9',
  terrain: { plain: 'firn', forest: 'blueIce', ridge: 'nunatak', lake: 'meltwater' },
  water,
  preload: () => atlasBitmap(snow),
  scenery: {
    settlements: {
      pool: '#8ec9cd',
      veins: ['#64d9ff', '#254a67', '#efffff', '#6f9089', '#dceaf4'],
      trim: '#457d91',
      stone: ['#505775', '#8799b9', '#acbdd3', '#e1f1fa', '#ffffff'],
      leaves: '#d0e9ec',
      herb: 'herbTide',
      pigments: ['#92b6c2', '#f8eee4', '#a9deea'],
      foliage: pigment('frost'),
      soil: [134, 172, 188, 0.5, 30],
      snow: true,
    },
    summits: true,
    snow: true,
    cliff: { tint: [0.88, 1.02, 1.24] },
    woodland: snowWood,
    reflection: riverReflection,
  },
} satisfies Surface;

export const iceLandscape = riverTerrain(surface, ice);
