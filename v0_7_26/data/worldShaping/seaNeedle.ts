import type { WorldKeystone } from '../../types/worldShaping';
import { glow } from '../../screens/worldShaping/map/ink';
import { crystalSpark } from './keystones';

export interface WhirlpoolSite {
  kind: 'whirlpool';
  columns: [q: number, first: number, last: number][];
  /** Radius and sea stack positions relative to the crystal, in map units. */
  radius: number;
  stacks: { x: number; y: number; width: number; height: number; art: string }[];
}

export const seaNeedle: WorldKeystone = {
  qitherPoints: 1,
  ...crystalSpark(12),
  hue: '#90fff5',
  terrain(c, _art, t) {
    c.globalCompositeOperation = 'screen';
    glow(c, 0, 3, 27 + 3 * Math.sin(1.35 * t), '#5feace38');
  },
};

export const needleCurrent: WhirlpoolSite = {
  kind: 'whirlpool',
  radius: 103,
  stacks: [
    { x: -84, y: 19, width: 12, height: 14, art: 'split-buttress' },
    { x: 51, y: -40, width: 13, height: 11, art: 'long-spur' },
    { x: 31, y: 55, width: 12, height: 10, art: 'ridge-crags' },
  ],
  columns: [
    [-19, 26, 29],
    [-18, 25, 29],
    [-17, 24, 25],
    [-17, 28, 29],
    [-16, 23, 24],
    [-16, 28, 29],
    [-15, 23, 24],
    [-15, 27, 28],
    [-14, 23, 24],
    [-14, 26, 27],
    [-13, 23, 23],
    [-13, 25, 26],
    [-12, 23, 23],
    [-12, 25, 25],
    [-11, 22, 22],
    [-11, 24, 24],
  ],
};
