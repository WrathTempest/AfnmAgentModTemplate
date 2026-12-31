import type { MountainSite } from './firstPeakRange';
import type { WorldKeystone } from '../../types/worldShaping';
import type { Position } from '../../types/breakthrough';
import { glow } from '../../screens/worldShaping/map/ink';
import { crystalSpark } from './keystones';

export interface MirrorLakeSite {
  kind: 'mirror';
  columns: [q: number, first: number, last: number][];
  /** Projected map units relative to the keystone. Mountains meet their reflections at the shore. */
  moon: Position & { radius: number };
  mist: (Position & { width: number })[];
  /** Back to front. The bottom centre of each painting is relative to the crystal. */
  peaks: {
    art: MountainSite['art'] | 'ridge-saddle';
    x: number;
    y: number;
    width: number;
    height: number;
    snow: 1 | 2 | 3 | 4 | 5;
    flip?: boolean;
  }[];
}

export const hangingLake: WorldKeystone = {
  qitherPoints: 1,
  ...crystalSpark(12),
  hue: '#b6eeff',
  terrain(c, _art, t) {
    c.globalCompositeOperation = 'screen';
    glow(c, 0, 6, 32 + 2 * Math.sin(t), '#afcbff78');
  },
};

export const mirrorOfHeaven: MirrorLakeSite = {
  kind: 'mirror',
  moon: { x: -137, y: -23, radius: 15 },
  mist: [
    { x: -170, y: -92, width: 91 },
    { x: -81, y: -133, width: 123 },
    { x: 59, y: -127, width: 140 },
    { x: 152, y: -112, width: 106 },
  ],
  peaks: [
    { art: 'ridge-spur', x: 103, y: -103, width: 133, height: 82, snow: 5 },
    { art: 'ridge-twins', x: -56, y: -86, width: 125, height: 98, snow: 5, flip: true },
    { art: 'ridge-twins', x: 160, y: -93, width: 102, height: 60, snow: 3 },
    { art: 'ridge-buttress', x: 49, y: -100, width: 88, height: 59, snow: 3, flip: true },
    { art: 'ridge-shoulder', x: 1, y: -95, width: 94, height: 48, snow: 2 },
    { art: 'ridge-spur', x: -114, y: -75, width: 99, height: 51, snow: 2 },
    { art: 'ridge-buttress', x: -161, y: -61, width: 87, height: 64, snow: 3 },
    { art: 'ridge-shoulder', x: -193, y: -55, width: 73, height: 38, snow: 1 },
    { art: 'ridge-saddle', x: -107, y: -75, width: 70, height: 33, snow: 1 },
    { art: 'ridge-shoulder', x: 112, y: -96, width: 87, height: 42, flip: true, snow: 2 },
    { art: 'ridge-spur', x: 192, y: -82, width: 91, height: 51, snow: 1, flip: true },
    { art: 'ridge-spire', x: -74, y: -82, width: 66, height: 32, snow: 1, flip: true },
    { art: 'ridge-spur', x: 37, y: -94, width: 59, height: 32, snow: 1, flip: true },
    { art: 'ridge-shoulder', x: 145, y: -88, width: 79, height: 37, snow: 1 },
    { art: 'ridge-shoulder', x: -137, y: -62, width: 75, height: 29, snow: 1, flip: true },
  ],
  columns: [
    [-12, -22, -20],
    [-11, -24, -20],
    [-10, -25, -20],
    [-9, -26, -20],
    [-8, -27, -20],
    [-7, -28, -20],
    [-6, -29, -21],
    [-5, -29, -22],
    [-4, -30, -27],
    [-4, -24, -22],
    [-3, -31, -28],
    [-3, -24, -23],
    [-2, -31, -28],
    [-2, -25, -23],
    [-1, -32, -28],
    [-1, -26, -24],
    [0, -32, -28],
    [0, -26, -25],
    [1, -33, -29],
    [1, -27, -26],
    [2, -34, -30],
    [2, -28, -27],
    [3, -34, -31],
    [3, -28, -28],
    [4, -34, -31],
    [5, -34, -32],
    [6, -33, -32],
  ],
};
