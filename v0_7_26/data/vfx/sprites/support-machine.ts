import type { VfxSprite } from '../../../types/vfx';
import supportMachineAsset from '../../../assets/vfx/battle/native/support/support-machine.png';

export const supportMachineSprite: VfxSprite = {
  name: 'support-machine',
  image: supportMachineAsset,
  kind: 'aura',
  columns: 6,
  rows: 1,
  frames: 6,
};
