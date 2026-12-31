import type { VfxSprite } from '../../../types/vfx';
import eclipseDiscAsset from '../../../assets/vfx/persistent/celestial/eclipse-disc.png';

export const eclipseDiscSprite: VfxSprite = {
  name: 'eclipse-disc',
  image: eclipseDiscAsset,
  kind: 'aura',
  columns: 1,
  rows: 1,
  frames: 1,
};
