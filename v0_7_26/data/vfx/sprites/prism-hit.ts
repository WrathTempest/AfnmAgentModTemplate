import type { VfxSprite } from '../../../types/vfx';
import prismHitAsset from '../../../assets/vfx/battle/native/animations/prism-hit.png';

export const prismHitSprite: VfxSprite = {
  name: 'prism-hit',
  image: prismHitAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  pivot: { x: 139, y: 144.07999999999998 },
};
