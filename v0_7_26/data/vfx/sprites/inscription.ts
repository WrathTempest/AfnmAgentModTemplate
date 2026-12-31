import type { VfxSprite } from '../../../types/vfx';
import inscriptionAsset from '../../../assets/vfx/battle/enlightenment/animations/inscription.png';

export const inscriptionSprite: VfxSprite = {
  name: 'inscription',
  image: inscriptionAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
