import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/blood-claw.png';

export const signatureBloodClaw: VfxSprite = {
  name: 'blood-claw-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 83, y: 83, width: 450, height: 403 },
  pivot: { x: 288, y: 288 },
};
