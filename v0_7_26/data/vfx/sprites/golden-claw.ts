import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/golden-claw.png';

export const goldenClaw: VfxSprite = {
  name: 'golden-claw',
  image: imageAsset,
  kind: 'sweep',
  columns: 1,
  rows: 1,
  frames: 1,
  orientation: -0.5,
};
