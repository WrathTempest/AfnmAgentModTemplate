import type { VfxSprite } from '../../../types/vfx';
import mandibleHitAsset from '../../../assets/vfx/battle/native/animations/mandible-hit.png';

export const mandibleHitSprite: VfxSprite = {
  name: 'mandible-hit',
  image: mandibleHitAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  pivot: { x: 140, y: 214.08 },
};
