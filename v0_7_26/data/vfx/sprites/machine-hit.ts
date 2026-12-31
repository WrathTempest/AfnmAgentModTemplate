import type { VfxSprite } from '../../../types/vfx';
import machineHitAsset from '../../../assets/vfx/battle/native/animations/machine-hit.png';

export const machineHitSprite: VfxSprite = {
  name: 'machine-hit',
  image: machineHitAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  pivot: { x: 165, y: 242 },
};
