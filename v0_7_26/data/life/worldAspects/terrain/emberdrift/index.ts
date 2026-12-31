import { pigment } from '../woodland';
import { riverTerrain } from '../../../../../screens/worldShaping/terrain/paint';
import { ember } from './emberdrift';
import { water } from './water';
import { burntWood } from '../woodland';

import sinter from '../../../../../assets/worldShaping/terrain/emberdrift/ash-sinter.webp';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
import type { Surface } from '../../../../../screens/worldShaping/terrain/surfaces';

export const surface = {
  biome: 'emberdrift',
  mapColor: '#e78939',
  terrain: { plain: 'plain', forest: 'basaltSpur', ridge: 'cinderRidge', lake: 'fireLake' },
  water,
  preload: () => atlasImage(sinter),
  scenery: {
    settlements: {
      pool: '#b96a39',
      veins: ['#ff8142', '#762e2c', '#fff6a2', '#8e4a32', '#e78734'],
      trim: '#c14f29',
      stone: ['#372533', '#684338', '#9b6144', '#df9964', '#ffdf8c'],
      leaves: '#cd6039',
      herb: 'herbFire',
      pigments: ['#995b3d', '#fa7c49', '#f9843e'],
      foliage: pigment('char'),
      soil: [158, 101, 76, 1.04, 14],
      cinders: true,
    },
    cinders: true,
    mist: 0,
    cliff: { tint: [0.72, 0.5, 0.47] },
    woodland: burntWood,
    reflection: { color: [255, 98, 22], strength: 6, light: 0.89 },
  },
} satisfies Surface;

export const emberdriftLandscape = riverTerrain(surface, ember);
