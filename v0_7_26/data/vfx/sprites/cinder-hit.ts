import type { VfxSprite } from '../../../types/vfx';
import cinderHitAsset from '../../../assets/vfx/battle/native/animations/cinder-hit.png';

export const cinderHitSprite: VfxSprite = {
  name: 'cinder-hit',
  image: cinderHitAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  pivot: { x: 159, y: 220.68 },
};
