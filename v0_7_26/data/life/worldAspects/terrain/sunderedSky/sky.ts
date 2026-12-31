import type { WorldView } from '../../../../../types/worldAspectRendering';
import type { PaintCell } from '../../../../../screens/worldShaping/terrain/province';
import type { Point } from '../../../../../screens/worldShaping/terrain/drawing';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
import washURL from '../../../../../assets/worldShaping/terrain/sunderedSky/sky-wash.webp';

const pigments = [
  { kind: 'silver', width: 0.021, tint: '156,175,199', light: '221,230,238', period: 55 },
  { kind: 'prism', width: 0.028, tint: '155,179,211', light: '244,241,232', period: 63 },
  { kind: 'ash', width: 0.034, tint: '112,117,128', light: '168,169,168', period: 77 },
  { kind: 'gold', width: 0.021, tint: '204,148,51', light: '253,216,133', period: 61 },
];

// A flight of stone makes a sustained rise in the fraction of land in a
// cross-section. Its troughs locate the open passages at any map position.
function findPassages(cells: PaintCell[], top: number, bottom: number) {
  const bands: { top: number; bottom: number }[] = [];
  let band: { top: number; bottom: number } | null = null;
  for (let y = top; y <= bottom + 0.6; y += 0.55) {
    const row = cells.filter((c) => Math.abs(c.xy[1] - y) < 1);
    if (!row.length) continue;
    const xs = row.map((c) => c.xy[0]),
      west = Math.min(...xs),
      east = Math.max(...xs);
    const inset = (east - west) * 0.16;
    const middle = row.filter((c) => c.xy[0] >= west + inset && c.xy[0] <= east - inset);
    const section = middle.length ? middle : row;
    const land = section.filter((c) => c.terrain !== 'openSky').length / section.length;
    if (land <= 0.28) {
      if (!band) {
        band = { top: y, bottom: y };
        bands.push(band);
      }
      band.bottom = y;
    } else band = null;
  }
  return bands.filter((b) => b.bottom - b.top > 1.1);
}

// Cross the passage on adjacent open cells. A low sinusoidal bias lets the
// thread drift from one shore to the other where the passage widens.
function trace(cells: PaintCell[], band: { top: number; bottom: number }, index: number) {
  const mid = (band.top + band.bottom) / 2;
  const lane = cells.filter((c) => c.terrain === 'openSky' && Math.abs(c.xy[1] - mid) < 4.0);
  if (lane.length < 3) return [];
  const west = Math.min(...lane.map((c) => c.xy[0])),
    east = Math.max(...lane.map((c) => c.xy[0]));
  const yAt = (x: number) =>
    mid +
    0.85 * Math.sin((x - west) * 0.37 + index * 0.8) +
    0.42 * Math.cos((x - west) * 0.59 - index);

  const endpointCost = (c, x: number) =>
    Math.abs(c.xy[0] - x) + 2.3 * Math.abs(c.xy[1] - yAt(c.xy[0]));
  const start = [...lane].sort((a, b) => endpointCost(a, west) - endpointCost(b, west))[0];
  const allowed = new Set(lane),
    distance = new Map([[start, 0]]),
    previous = new Map(),
    queue = [start];
  let end = start;
  while (queue.length) {
    queue.sort((a, b) => (distance.get(b) ?? Infinity) - (distance.get(a) ?? Infinity));
    const cell = queue.pop();
    if (!cell) break;
    if (endpointCost(cell, east) < endpointCost(end, east)) end = cell;

    for (const next of cell.near) {
      if (!next || !allowed.has(next)) continue;
      const [x, y] = next.xy,
        dy = y - yAt(x);
      const cost =
        (distance.get(cell) ?? Infinity) +
        Math.hypot(x - cell.xy[0], y - cell.xy[1]) +
        0.29 * dy * dy;
      if (cost >= (distance.get(next) ?? Infinity)) continue;
      distance.set(next, cost);
      previous.set(next, cell);
      if (!queue.includes(next)) queue.push(next);
    }
  }
  const path: Point[] = [];
  for (let c = end; c; c = previous.get(c)) path.unshift(c.xy);
  // Round the control polygon twice. The result remains inside corners of the
  // passage, with each sampled point still tied to the physical passage.
  let rounded = path;
  for (let pass = 0; pass < 3; pass++) {
    const points = [rounded[0]];
    for (let i = 1; i < rounded.length; i++) {
      const [ax, ay] = rounded[i - 1],
        [bx, by] = rounded[i];
      points.push(
        [0.72 * ax + 0.28 * bx, 0.72 * ay + 0.28 * by],
        [0.28 * ax + 0.72 * bx, 0.28 * ay + 0.72 * by],
      );
    }
    points.push(rounded[rounded.length - 1]);
    rounded = points;
  }
  return rounded;
}

function sampledBrush(
  path: number[][],
  start: number,
  end: number,
  index: number,
  pigment,
  bank = 0,
) {
  const lengths = [0];
  for (let i = 1; i < path.length; i++)
    lengths[i] =
      lengths[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
  const length = lengths[lengths.length - 1],
    points: {
      x: number;
      y: number;
      nx: number;
      ny: number;
      t: number;
      d: number;
      taper: number;
      fan: number;
    }[] = [];
  const count = Math.max(24, Math.ceil(length * (end - start) * 7));
  let k = 1;
  for (let i = 0; i <= count; i++) {
    const t = i / count,
      d = length * (start + t * (end - start));
    while (k < path.length - 1 && lengths[k] < d) k++;
    const [ax, ay] = path[k - 1],
      [bx, by] = path[k],
      dx = bx - ax,
      dy = by - ay;
    const segment = Math.hypot(dx, dy) || 1,
      f = (d - lengths[k - 1]) / segment;
    const x = ax + f * dx,
      y = ay + f * dy;
    // The little side currents open into a fan, then draw back together.
    const lead = bank * (0.24 + 0.21 * Math.sin(4.15 * t + index * 0.28));
    points.push({
      x: x - (dy / segment) * lead,
      y: y + (dx / segment) * lead,
      nx: -dy / segment,
      ny: dx / segment,
      t,
      d,
      taper: Math.sin(Math.PI * t) ** 0.72,
      fan: 0.2 + 0.8 * Math.sin(2.8 * t + index) ** 2,
    });
  }
  return {
    points,
    index,
    pigment,
    x0: Math.min(...points.map((p) => p.x)),
    x1: Math.max(...points.map((p) => p.x)),
    y0: Math.min(...points.map((p) => p.y)),
    y1: Math.max(...points.map((p) => p.y)),
  };
}

function makeCurrents(cells: PaintCell[], top: number, bottom: number, viewY: number) {
  const lanes = findPassages(cells, top, bottom)
    .map((b, i) => ({
      path: trace(cells, b, i),
      y: (b.top + b.bottom) / 2,
      index: i,
    }))
    .filter((l) => l.path.length > 12);
  const aroundView = [...lanes]
    .sort((a, b) => Math.abs(a.y - viewY) - Math.abs(b.y - viewY))
    .slice(0, 2)
    .sort((a, b) => a.y - b.y);
  const brushes: ReturnType<typeof sampledBrush>[] = [];
  for (const [i, lane] of lanes.entries()) {
    const local = aroundView.indexOf(lane);
    if (local >= 0) {
      // Let two currents meet briefly under the same slab before separating.
      brushes.push(sampledBrush(lane.path, 0.01, 0.68, i * 2, pigments[local * 2], -1));
      brushes.push(sampledBrush(lane.path, 0.4, 0.994, i * 2 + 1, pigments[local * 2 + 1], 1));
    } else {
      brushes.push(sampledBrush(lane.path, 0.04, 0.95, i * 2, pigments[(i + 1) % 4]));
    }
  }
  return brushes;
}

function paintCurrent(ctx: CanvasRenderingContext2D, brush, time: number) {
  const { points, index, pigment } = brush,
    { kind, width, tint, light, period } = pigment;
  const phase = (2 * Math.PI * time) / period + index * 1.51;
  const highlight = 0.5 + 0.33 * Math.sin(phase);
  for (const p of points) {
    const spread = (p.t - highlight) * 3.4;
    p.energy =
      (0.22 + 0.78 * Math.exp(-spread * spread)) *
      (0.76 + 0.24 * Math.cos(1.57 * p.d + index + phase * 0.3));
    const turn = p.d * 0.85 + 0.45 * Math.sin(p.d * 1.61 + index);
    p.sweep =
      (0.16 * Math.sin(turn + phase * 0.25) + 0.052 * Math.sin(1.54 * p.d - phase * 0.45)) *
      p.taper;
    p.bristle = p.taper * p.fan * Math.sin(1.33 * turn - phase * 0.5);
    p.wisp =
      p.taper *
      (0.35 + 0.65 * Math.sin(3.2 * p.t + 0.3 * index) ** 2) *
      Math.sin(4.8 * p.t + 0.6 * Math.sin(p.d * 1.68) - phase * 0.32);
  }
  const grad = (color, opacity: number) => {
    const a = points[0],
      b = points.at(-1);
    const ink = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    for (const [step, alpha] of [
      [0, 0],
      [0.1, 0.28],
      [0.24, 0.6],
      [0.46, 0.88],
      [0.67, 1],
      [0.83, 0.68],
      [1, 0],
    ])
      ink.addColorStop(step, 'rgba(' + color + ',' + alpha * opacity + ')');
    return ink;
  };
  function mark(color, opacity, size: number, offset = 0, split = 0, drift = 0) {
    ctx.fillStyle = grad(color, opacity);
    ctx.beginPath();
    for (const sign of [1, -1]) {
      for (let j = 0; j < points.length; j++) {
        const p = points[sign === 1 ? j : points.length - 1 - j];
        const side =
          p.sweep +
          p.taper * offset +
          p.bristle * split +
          p.wisp * drift +
          sign * size * p.taper * p.energy;
        const x = p.x + p.nx * side,
          y = p.y + p.ny * side;
        if (sign === 1 && j === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.closePath();
    ctx.fill();
  }
  mark(tint, 0.028, width * 9, 0, 0.075, 0.095);
  mark(tint, 0.07, width * 4, 0, 0.048, 0.055);
  if (kind === 'silver') {
    mark(tint, 0.58, 0.013, -0.055, 0.13, 0.2);
    mark(light, 0.86, width, 0, 0.02);
    mark(light, 0.41, 0.009, 0.09, 0.13, -0.18);
  } else if (kind === 'prism') {
    mark('131,199,215', 0.78, 0.019, -0.067, 0.15, 0.17);
    mark('209,157,191', 0.73, 0.017, 0.076, -0.1, -0.19);
    mark(light, 0.95, width, 0, 0.019);
  } else if (kind === 'ash') {
    mark(tint, 0.35, 0.024, -0.082, 0.14, 0.24);
    mark(tint, 0.4, 0.03, 0.075, 0.09, -0.2);
    mark(light, 0.69, width, 0, 0.061);
    mark(light, 0.44, 0.011, 0.117, 0.14, -0.18);
  } else {
    mark(tint, 0.96, width * 1.55, 0, 0.018);
    mark(light, 0.93, 0.013, -0.014, 0.018);
    mark(tint, 0.62, 0.009, 0.085, 0.07, 0.14);
  }
}

export async function makeSky(world: { cells: PaintCell[] }) {
  const cells = world.cells;
  const xs = cells.map((c) => c.xy[0]),
    ys = cells.map((c) => c.xy[1]);
  const left = Math.min(...xs) - 1,
    top = Math.min(...ys) - 1,
    bottom = Math.max(...ys) + 1;
  const width = Math.max(...xs) + 1 - left;
  const center = [0, 0];
  const currents = makeCurrents(cells, top, bottom, center[1]);
  const wash = await atlasImage(washURL);
  return {
    draw(ctx: CanvasRenderingContext2D, _scale: number) {
      ctx.drawImage(wash, left, top, width, bottom - top);
    },
    motion(ctx: CanvasRenderingContext2D, nav: WorldView, time: number) {
      const halfWidth = nav.w / (2 * nav.scale),
        halfHeight = nav.h / (2 * nav.scale);
      for (const brush of currents) {
        if (
          brush.x1 < nav.x - halfWidth - 0.4 ||
          brush.x0 > nav.x + halfWidth + 0.4 ||
          brush.y1 < nav.y - halfHeight - 0.4 ||
          brush.y0 > nav.y + halfHeight + 0.4
        )
          continue;
        paintCurrent(ctx, brush, time);
      }
    },
  };
}
