import type { VfxSprite } from '../../../types/vfx';
import eclipse from '../../../assets/vfx/signatures/animated/annihilation-eclipse.png';
import roots from '../../../assets/vfx/signatures/animated/annihilation-roots.png';

export const annihilationEclipse: VfxSprite = {
  name: 'Annihilation eclipse',
  image: eclipse,
  kind: 'projectile',
  columns: 8,
  rows: 8,
  frames: 64,
  content: { x: 0, y: 0, width: 320, height: 320 },
  pivot: { x: 160, y: 144 },
};

export const annihilationRoots: VfxSprite = {
  ...annihilationEclipse,
  name: 'Annihilation roots',
  image: roots,
  kind: 'ground',
};
