import type { VfxSprite } from '../../../types/vfx';
import image from '../../../assets/vfx/encounter/deathmark-seal.png';
export const deathmarkSealSprite: VfxSprite = {
  name: 'deathmark-seal',
  image: image,
  kind: 'aura',
  columns: 4,
  rows: 1,
  frames: 4,
  content: { x: 131, y: 133, width: 310, height: 301 },
  pivot: { x: 288, y: 288 },
};
