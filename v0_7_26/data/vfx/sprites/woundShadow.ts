import type { VfxSprite } from '../../../types/vfx';
import devouringAsset from '../../../assets/vfx/signatures/wound/world-devouring-shadow.png';
import covenantAsset from '../../../assets/vfx/signatures/wound/black-covenant.png';

export const worldDevouringShadowSprite: VfxSprite = {
  name: 'world-devouring-shadow',
  image: devouringAsset,
  kind: 'burst',
  columns: 8,
  rows: 1,
  frames: 8,
  content: { x: 109, y: 132, width: 282, height: 251 },
  pivot: { x: 256, y: 256 },
};

export const blackCovenantSprite: VfxSprite = {
  name: 'black-covenant',
  image: covenantAsset,
  kind: 'aura',
  columns: 8,
  rows: 1,
  frames: 8,
  content: { x: 41, y: 59, width: 419, height: 395 },
  pivot: { x: 256, y: 256 },
};
