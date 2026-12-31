import type { VfxSprite } from '../../../types/vfx';
import image from '../../../assets/vfx/encounter/failsafe-plates.png';
export const failsafePlatesSprite: VfxSprite = {
  name: 'failsafe-plates',
  image: image,
  kind: 'aura',
  columns: 4,
  rows: 1,
  frames: 4,
  content: { x: 170, y: 152, width: 261, height: 289 },
  pivot: { x: 288, y: 288 },
};
