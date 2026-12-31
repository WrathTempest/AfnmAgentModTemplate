import type { VfxSprite } from '../../../types/vfx';
import image from '../../../assets/vfx/encounter/spatial-lattice.png';
export const spatialLatticeSprite: VfxSprite = {
  name: 'spatial-lattice',
  image: image,
  kind: 'aura',
  columns: 4,
  rows: 1,
  frames: 4,
  content: { x: 148, y: 121, width: 277, height: 358 },
  pivot: { x: 288, y: 288 },
};
