import type { VfxSprite } from '../../../types/vfx';
import image from '../../../assets/vfx/encounter/sonic-wave.png';
export const sonicWaveSprite: VfxSprite = {
  name: 'sonic-wave',
  image: image,
  kind: 'sweep',
  columns: 4,
  rows: 1,
  frames: 4,
  content: { x: 198, y: 151, width: 236, height: 250 },
  pivot: { x: 288, y: 288 },
};
