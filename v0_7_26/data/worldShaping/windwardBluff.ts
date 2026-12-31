import type { WorldHex, WorldKeystone } from '../../types/worldShaping';
import { crystalSpark, mist } from './keystones';

type Point = [x: number, y: number];

export interface FloatingIsles {
  /** The mainland hex at the foot of the ascent. */
  landing: WorldHex['key'];
  lift: number;
  /** Projected map units relative to the crystal. Walk the lip clockwise. */
  shelf: Point[];
  stream: [x: number, y: number, halfWidth: number][];
  fallHeight: number;
  steps: { x: number; y: number; width: number; depth: number }[];
  groves: Point[];
}

export const windwardBluff: WorldKeystone = {
  ...crystalSpark(-5),
  qitherPoints: 1,
  hue: '#afffea',
  terrain(ctx, _art, time) {
    mist(ctx, time, -7, 46);
  },
};

export const windwardIsles: FloatingIsles = {
  landing: '-40,25',
  lift: 96,
  shelf: [
    [-83, -14],
    [-73, -18],
    [-69, -25],
    [-57, -28],
    [-52, -32],
    [-37, -30],
    [-29, -23],
    [-16, -22],
    [-9, -19],
    [6, -20],
    [16, -24],
    [28, -22],
    [42, -30],
    [55, -33],
    [69, -27],
    [74, -20],
    [83, -15],
    [80, -10],
    [64, -5],
    [59, 1],
    [46, 3],
    [41, 11],
    [30, 13],
    [22, 20],
    [9, 21],
    [-3, 29],
    [-12, 29],
    [-24, 37],
    [-37, 30],
    [-39, 25],
    [-57, 19],
    [-65, 11],
    [-72, 9],
    [-75, 1],
    [-83, -6],
  ],
  stream: [
    [59, -9, 0],
    [58, -9, 1.8],
    [56, -9, 2.1],
    [53, -9, 3.3],
    [50, -8, 2.6],
    [48, -7, 1.3],
    [46, -5, 0.9],
    [40, -1, 1.1],
    [39, 5, 1.5],
    [33, 7, 1.3],
    [25, 8, 1.6],
    [18, 14, 2.1],
    [11, 14, 1.4],
    [4, 12, 1.2],
    [-5, 14, 1.9],
    [-13, 20, 2.7],
    [-22, 18, 1.9],
    [-31, 12, 1.7],
    [-41, 10, 2.1],
    [-49, 11, 1.6],
    [-53, 15, 2],
    [-53, 21, 2.4],
  ],
  fallHeight: 88,
  steps: [
    { x: 93, y: -1, width: 14, depth: 6 },
    { x: 101, y: 17, width: 19, depth: 8 },
    { x: 83, y: 35, width: 21, depth: 10 },
    { x: 67, y: 53, width: 30, depth: 12 },
    { x: 84, y: 77, width: 23, depth: 11 },
    { x: 61, y: 96, width: 36, depth: 15 },
  ],
  groves: [
    [-54, -18],
    [52, -17],
    [-63, -13],
    [-46, -12],
    [61, -12],
    [-56, -9],
    [-50, -5],
    [43, -12],
    [-58, -1],
  ],
};
