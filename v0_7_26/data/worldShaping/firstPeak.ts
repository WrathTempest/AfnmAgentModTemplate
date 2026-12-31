import type { WorldKeystone } from '../../types/worldShaping';
import { crystalSpark } from './keystones';
import { glow } from '../../screens/worldShaping/map/ink';
import { atlasImage } from '../../screens/worldShaping/terrain/image';
import mistUrl from '../../assets/worldShaping/terrain/atlas/passing-mist.webp';

type Brush = CanvasRenderingContext2D;
let mist: HTMLImageElement | undefined;

function drift(
  c: Brush,
  t: number,
  x: number,
  y: number,
  width: number,
  row: number,
  angle: number,
) {
  if (!mist) return;
  const frame = mist.naturalHeight / 8;
  c.save();
  c.translate(x + Math.sin(t * 0.24 + row) * 9, y + Math.sin(t * 0.4 + row) * 1.8);
  c.rotate(angle);
  c.globalAlpha = 0.38;
  c.drawImage(
    mist,
    0,
    row * frame,
    mist.naturalWidth,
    frame,
    -width / 2,
    -width * 0.095,
    width,
    width * 0.19,
  );
  c.restore();
}

const foot = 38;

export const firstPeak: WorldKeystone = {
  qitherPoints: 1,
  ...crystalSpark(foot),
  hue: '#97ffd6',
  async preload() {
    mist = await atlasImage(mistUrl);
  },
  terrain(c, art, t) {
    c.drawImage(art.getImage('ridge-talus', 128), -10, foot - 7, 20, 8);
    const color = '#84ffdf';

    c.save();
    c.globalCompositeOperation = 'screen';
    drift(c, t, 4, 68, 196, 4, -0.11);
    drift(c, t, -115, 38, 150, 2, 0.19);
    drift(c, t, 126, 46, 172, 6, -0.14);
    drift(c, t, -20, 30, 108, 0, -0.08);
    glow(c, 0, foot - 5, 22, color + '4a');
    c.restore();
  },
};
