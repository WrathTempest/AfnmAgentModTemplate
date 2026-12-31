import type { VfxSprite } from '../../../types/vfx';
import cloudControllerAsset from '../../../assets/vfx/battle/cloud/identity/cloud-controller.png';

export const cloudControllerSprite: VfxSprite = {
  name: 'cloud-controller',
  image: cloudControllerAsset,
  kind: 'aura',
  columns: 1,
  rows: 1,
  frames: 1,
  ...{},
};
