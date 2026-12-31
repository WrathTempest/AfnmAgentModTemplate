import type { VfxIdentity } from '../../../types/vfx';
import { silkCord } from '../materials/silk-cord';
export const fateIdentity: VfxIdentity = {
  name: 'fate',
  layers: [],
  ribbons: {
    sprite: silkCord,
    count: 3,
    radius: 25,
    height: 86,
    width: 1.8,
    alpha: 0.9,
    speed: 0.3,
    waves: 1.5,
  },
};
