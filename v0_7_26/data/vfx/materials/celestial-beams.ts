import type { VfxSprite } from '../../../types/vfx';
import sun from '../../../assets/vfx/battle/celestial/beams/sun.png';
import moon from '../../../assets/vfx/battle/celestial/beams/moon.png';
import eclipse from '../../../assets/vfx/battle/celestial/beams/eclipse.png';
import harmonic from '../../../assets/vfx/battle/celestial/beams/harmonic.png';

export const sunBeam: VfxSprite = {
  name: 'sun-beam',
  image: sun,
  kind: 'beam',
  columns: 1,
  rows: 4,
  frames: 4,
  registerBeam: true,
  framesPerSecond: 7,
};

export const moonBeam: VfxSprite = {
  name: 'moon-beam',
  image: moon,
  kind: 'beam',
  columns: 1,
  rows: 4,
  frames: 4,
  registerBeam: true,
  framesPerSecond: 4,
};

export const eclipseBeam: VfxSprite = {
  name: 'eclipse-beam',
  image: eclipse,
  kind: 'beam',
  columns: 1,
  rows: 4,
  frames: 4,
  registerBeam: true,
  framesPerSecond: 3,
};

export const harmonicBeam: VfxSprite = {
  name: 'harmonic-beam',
  image: harmonic,
  kind: 'beam',
  columns: 1,
  rows: 4,
  frames: 4,
  registerBeam: true,
  framesPerSecond: 6,
};
