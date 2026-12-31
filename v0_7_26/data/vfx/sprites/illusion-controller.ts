import type { VfxSprite } from '../../../types/vfx';
import illusionControllerAsset from '../../../assets/vfx/battle/illusion/identity/illusion-controller.png';

export const illusionControllerSprite: VfxSprite = {
  name: 'illusion-controller',
  image: illusionControllerAsset,
  kind: 'aura',
  columns: 1,
  rows: 1,
  frames: 1,
  ...{},
};
