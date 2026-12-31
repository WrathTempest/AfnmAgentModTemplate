import type { PaintCell } from '../../../../../screens/worldShaping/terrain/province';
import type { Point } from '../../../../../screens/worldShaping/terrain/drawing';
import { scenePitch } from '../../../../../util/worldSceneSite';

// The wind follows the lee of the long rock beds. Each low pocket is separate,
// leaving a way through on either bank even where two pockets draw close.
const pockets = [
  [27.7, -32.4, 2.15, 1.3, -0.31],
  [35.0, -28.4, 3.15, 1.58, -0.37],
  [32.7, -20.7, 1.4, 1.09, 0.45],
  [39.2, -18.6, 2.7, 1.71, 0.29],
  [44.7, -13.1, 1.5, 1.17, -0.44],
  [36.6, -9.8, 3.3, 1.48, -0.24],
  [44.9, -7.2, 1.7, 1.17, 0.3],
];

const fins = [
  [
    [28.5, -35.2],
    [30.5, -33.8],
  ],
  [
    [30.0, -29.9],
    [31.6, -29.1],
  ],
  [
    [37.2, -26.3],
    [38.8, -25.7],
    [40.3, -24.2],
  ],
  [
    [31.0, -24.9],
    [33.2, -24.1],
    [34.0, -23.7],
  ],
  [
    [35.7, -16.6],
    [37.8, -16.0],
    [39.8, -15.5],
  ],
  [
    [42.9, -22.4],
    [44.1, -21.5],
  ],
  [
    [32.5, -14.1],
    [33.7, -13.7],
  ],
  [
    [41.0, -10.3],
    [42.6, -9.0],
  ],
  [
    [39.8, -6.9],
    [41.7, -6.4],
  ],
  [
    [48.4, -12.0],
    [48.7, -10.6],
  ],
];

const inPocket = (x: number, y: number) =>
  pockets.some(([cx, cy, rx, ry, a]) => {
    const dx = x - cx,
      dy = y - cy,
      s = Math.sin(a),
      c = Math.cos(a);
    return (
      ((dx * c + dy * s) / rx) ** 2 + ((dy * c - dx * s) / ry) ** 2 <
      1 + 0.08 * Math.sin(1.32 * x + 0.71 * y)
    );
  });

const inFin = (x: number, y: number) =>
  fins.some((line) =>
    line.slice(1).some(([bx, by], i) => {
      const [ax, ay] = line[i],
        dx = bx - ax,
        dz = (by - ay) / scenePitch,
        px = x - ax,
        pz = (y - ay) / scenePitch;
      const t = Math.max(0, Math.min(1, (px * dx + pz * dz) / (dx * dx + dz * dz)));
      return Math.hypot(px - t * dx, pz - t * dz) < 0.94;
    }),
  );

export function findWells(cells: PaintCell[]) {
  const remaining = new Set<PaintCell>(cells.filter((c) => c.terrain === 'windWell')),
    wells: { cells: PaintCell[]; center: Point; radius: number }[] = [];
  for (const seed of remaining) {
    remaining.delete(seed);
    const group = [seed];
    for (const c of group) for (const n of c.near) if (n && remaining.delete(n)) group.push(n);
    const x = group.reduce((v, c) => v + c.xy[0], 0) / group.length;
    const y = group.reduce((v, c) => v + c.xy[1], 0) / group.length;
    const radius = Math.sqrt((group.length * 1.5 * Math.sqrt(3) * scenePitch) / Math.PI);
    wells.push({ cells: group, center: [x, y], radius });
  }
  return wells;
}

export { inPocket, inFin, pockets, fins };
