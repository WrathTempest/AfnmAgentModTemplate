import type { WorldScenery } from '../../../../../types/worldScenery';
import type { RimPoint } from './raster';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { paintAsync } from './rasterPool';
import { decodeBitmap } from '../../../../../screens/worldShaping/terrain/image';
import vapour from '../../../../../assets/worldShaping/terrain/atlas/passing-mist.webp';
import ledges from '../../../../../assets/worldShaping/terrain/islands/cliffs/limestone-beds.webp';
import spurs from '../../../../../assets/worldShaping/terrain/islands/cliffs/crags.webp';
import frames from '../../../../../assets/worldShaping/terrain/islands/cliffs/frames.json';

export type CoastLine = [x: number, y: number, ground?: WorldScenery, sky?: WorldScenery][];
interface CliffFace {
  x: number;
  y: number;
  w: number;
  h: number;
  canvas: HTMLCanvasElement;
}
interface RimTile {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  part: [RimPoint, RimPoint][];
  origin: number;
  bounds: ReturnType<typeof faceBounds>;
  area: number;
  density?: number;
  face?: CliffFace;
}
const clamp = (x: number) => Math.min(1, Math.max(0, x));

const ease = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

const mix = (a, b, t: number) => a + (b - a) * t;

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

type CliffPixels = Awaited<ReturnType<typeof pixelsOf>>;
let textures: Promise<[CliffPixels, CliffPixels, HTMLImageElement]> | undefined;

async function image(url: string) {
  const source = new Image();
  source.src = url;
  await source.decode();
  return source;
}

async function pixelsOf(url: string) {
  const source = await decodeBitmap(url);
  const canvas = document.createElement('canvas');
  const w = (canvas.width = source.width),
    h = (canvas.height = source.height);
  const ctx = terrainContext(canvas, { willReadFrequently: true });
  ctx.drawImage(source, 0, 0);
  source.close();
  return { w, h, p: ctx.getImageData(0, 0, w, h).data };
}

function rim(line) {
  const length = line.length - 1,
    loop = distance(line[0], line[length]) < 0.001;
  const path = new Path2D();
  let walked = 0;
  const points = line.map(([x, y, land, sky], i) => {
    if (i) {
      walked += distance(line[i - 1], line[i]);
      path.lineTo(x, y);
    } else path.moveTo(x, y);
    return {
      x,
      y,
      s: walked,
      tint: land?.cliff?.tint ?? [1.02, 1, 0.97],
      night: sky?.cliff?.night ?? 0,
    };
  });
  const sample = (i: number) =>
    points[loop ? ((i % length) + length) % length : Math.max(0, Math.min(length, i))];
  const seed = Math.floor(Math.abs(43 * line[0][0] + 51 * line[0][1]));
  for (let i = 0; i <= length; i++) {
    const q = points[i];
    const a = sample(i - 7),
      b = sample(i + 7);
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    q.nx = (b.y - a.y) / d;
    q.ny = (a.x - b.x) / d;
    q.facing = clamp(q.ny);
    q.light = 0.84 + 0.16 * q.facing - (0.13 * (b.y - a.y)) / d;
    q.drop =
      (1.0 + 0.14 * Math.sin(q.x * 1.32 + q.y * 0.88) + 0.09 * Math.sin(q.x * 0.43 - q.y * 0.5)) *
      (0.81 + 0.19 * q.facing);
    // The short facets on a ravine and the long runs of the plateau
    // have different sample spacing. Blend over distance along the rim.
    const average = [0, 0, 0, 0];
    let sum = 0,
      exposure = 0;
    for (const step of [-1, 1]) {
      let prev = q,
        arc = 0;
      for (let j = 1; j <= length && arc < 1.06; j++) {
        const n = sample(i + j * step);
        if (n === prev) break;
        const span = Math.hypot(n.x - prev.x, n.y - prev.y);
        const w = span * ease(1 - (arc + span * 0.5) / 1.06);
        sum += w;
        if (span) exposure += (step * (prev.x - n.x) * w) / span;
        for (let k = 0; k < 3; k++) average[k] += w * (n.tint[k] + prev.tint[k]) * 0.5;
        average[3] += w * (n.night + prev.night) * 0.5;
        arc += span;
        prev = n;
      }
    }
    q.color = sum ? average.map((c: number) => c / sum) : [...q.tint, q.night];
    // Project the strata downwards. Carry the tilt along a steep flank,
    // but never let a single facet on the far side expose a rock chip.
    const bank = sum ? exposure / sum : q.ny;
    q.slope = 0.39 * q.nx * ease((bank + 0.45) / 0.29);
  }
  // A wall turns out of view where its projected width changes sign.
  // Break the exposed corners into shoulders before subdividing for the
  // cache. The end of a cache tile must never become a geological edge.
  const facing = (p) => p.ny + p.nx * p.slope;
  const tips: number[] = [];
  for (let i = 1; i <= length; i++) {
    const prev = sample(i - 1),
      p = points[i];
    const a = facing(prev),
      b = facing(p);
    if (a > 0 !== b > 0) tips.push(mix(prev.s, p.s, a / (a - b)));
  }
  if (loop && tips.length) {
    tips.unshift(tips[tips.length - 1] - walked);
    tips.push(walked + tips[1]);
  }
  let nextTip = 0;
  for (const p of points) {
    while (tips[nextTip] < p.s) nextTip++;
    const end = Math.min(
      1.16,
      p.s - (tips[nextTip - 1] ?? -Infinity),
      (tips[nextTip] ?? Infinity) - p.s,
    );
    const tooth = 0.5 + 0.29 * Math.cos(p.x * 16 - p.y * 11) + 0.21 * Math.cos(p.y * 37 + p.x * 21);
    const taper = ease((end + 0.045) / 1.16);
    p.edge = 1 - taper;
    // At a grazing angle a full-size notch would project back above
    // the start of the exposed face as an isolated fleck of stone.
    p.cut = p.edge * ease(facing(p) / 0.38);
    p.fullDrop = p.drop;
    p.drop *= 0.075 + 0.925 * (taper + (1 - taper) * Math.min(1, end * 5) * (0.08 + 0.4 * tooth));
    p.light *= 0.78 + 0.22 * taper;
  }
  const parts: RimTile[] = [];
  const lip = new Path2D(),
    glints = new Path2D();
  const vapours: { x: number; y: number; row: number; w: number; night: number }[] = [];
  let next = 1;
  for (let i = 1; i <= length; i++) {
    const a = points[i - 1],
      b = points[i],
      span = b.s - a.s;
    if (span < 0.0001) continue;
    const ny = (a.x - b.x) / span;
    if (a.s > next && ny > 0.24) {
      vapours.push({
        x: a.x,
        y: a.y + a.drop * 2.13,
        row: (seed + i) % 8,
        w: 3.2 + 1.4 * Math.sin(a.x + a.y),
        night: a.night,
      });
      next = a.s + 2.8 + Math.cos(2.3 * a.y - a.x);
    }
    if (facing(a) <= 0 && facing(b) <= 0) continue;
    lip.moveTo(a.x, a.y);
    lip.lineTo(b.x, b.y);
    lip.lineTo(b.x + 0.09 * b.slope, b.y + 0.09);
    lip.lineTo(a.x + 0.09 * a.slope, a.y + 0.09);
    lip.closePath();
    if (Math.sin(5.6 * a.s) + 0.48 * Math.cos(13 * b.s) > -0.18) {
      glints.moveTo(a.x, a.y);
      glints.lineTo(b.x, b.y);
    }
  }
  // Anchor each bed where the wall turns out of sight. A distant
  // change in a closed coast's length then leaves these strata fixed.
  const exposed = (a, b) => facing(a) > 0 || facing(b) > 0 || a.x > b.x;
  let first = 0;
  if (loop) {
    while (first < length && exposed(points[first], points[first + 1])) first++;
    first %= length;
  }
  let part: [RimPoint, RimPoint][] = [],
    origin,
    offset;
  for (let j = 0; j < length; j++) {
    const i = (first + j) % length;
    const a = points[i],
      b = points[i + 1];
    // The rake can reveal more of a bend below the lip.
    if (!exposed(a, b)) continue;
    if (origin === undefined) {
      origin = Math.floor(Math.abs(43 * a.x + 51 * a.y));
      offset = 0;
    }
    const end = offset + distance(line[i], line[i + 1]);
    part.push([
      { ...a, s: offset },
      { ...b, s: end },
    ]);
    offset = end;
    const last = j + 1 === length || !exposed(b, sample(i + 2));
    if (last || end - part[0][0].s > 6) {
      const all = part.flat();
      const x0 = Math.min(...all.map((v) => v.x)) - 2.1,
        y0 = Math.min(...all.map((v) => v.y)) - 1.04;
      const x1 = Math.max(...all.map((v) => v.x)) + 2.1,
        y1 = Math.max(...all.map((v) => v.y)) + 5.6;
      const tile = { x0, x1, y0, y1, part, origin, bounds: faceBounds({ part }), area: 0 };

      const b = tile.bounds;
      tile.area = (b.x1 - b.x0 + 0.1) * (b.y1 - b.y0 + 0.1);
      parts.push(tile);
      part = [];
      if (last) origin = undefined;
    }
  }
  return { path, parts, lip, glints, vapours };
}

// Beyond 3.7 drops even the least eroded rock has faded. Bound the
// projected columns at both extremes of each pair, including the cuts.
function faceBounds({ part }: Pick<RimTile, 'part'>) {
  let x0 = Infinity,
    x1 = -Infinity,
    y0 = Infinity,
    y1 = -Infinity;
  for (const [a, b] of part) {
    const top = Math.min(a.y, b.y) - 0.06;
    const bottom = Math.max(a.y + 3.7 * a.drop, b.y + 3.7 * b.drop);
    y0 = Math.min(y0, top);
    y1 = Math.max(y1, bottom);
    for (const p of [a, b]) {
      const u = p.x + p.slope * (top - p.y);
      const v = p.x + p.slope * (bottom - p.y);
      x0 = Math.min(x0, u - 0.13 * p.cut, v - 0.13 * p.cut);
      x1 = Math.max(x1, u + 0.13 * p.cut, v + 0.13 * p.cut);
    }
  }
  return { x0: x0 - 0.06, y0, x1: x1 + 0.06, y1: y1 + 0.06 };
}

// Send one source row of each illustration, never the whole atlas.
// The original survey remains available if a worker cannot start.
function band(source, y: number, width: number, h: number, transfers: ArrayBuffer[] | undefined) {
  const start = 4 * y * source.w;
  let p = source.p.subarray(start, start + h * source.w * 4);
  if (transfers) {
    p = p.slice();
    transfers.push(p.buffer);
  }
  return { p, width, w: source.w, h };
}

async function cliff({ part, bounds, origin }, density: number, stone, crags) {
  const [, row, width, height] = frames[origin % frames.length];
  const result = await paintAsync((transfers) => ({
    kind: 'cliff',
    part,
    bounds,
    origin,
    density,
    stone: band(stone, ((origin % 2) * stone.h) / 3, stone.w, stone.h / 3, transfers),
    crags: band(crags, row, width, height, transfers),
  }));
  if (!result) return;
  if (Array.isArray(result)) throw new Error('Expected a cliff raster.');
  const { data, w, h, x, y, leftInk, rightInk, topInk, bottomInk } = result;
  const canvas = document.createElement('canvas');
  // Keep a transparent filtering gutter on every edge of a strip.
  canvas.width = rightInk - leftInk + 5;
  canvas.height = bottomInk - topInk + 5;
  terrainContext(canvas).putImageData(new ImageData(data, w, h), 2 - leftInk, 2 - topInk);
  return {
    canvas,
    x: x + (leftInk - 2) / density,
    y: y + (topInk - 2) / density,
    w: canvas.width / density,
    h: canvas.height / density,
  };
}

// Changing a province inland refreshes the waterfall survey too. Keep
// unchanged coast sections while their current renderer is still alive.
const coastSections = new Map();

const paintedParts = new Map();

function partKey(p: RimTile) {
  const a = p.part[0][0];
  return [a.x, a.y, a.s, p.origin, p.part.length].join();
}

function sameColumn(a: RimPoint, b: RimPoint) {
  return (
    a.x === b.x &&
    a.y === b.y &&
    a.s === b.s &&
    a.slope === b.slope &&
    Math.abs(a.edge - b.edge) < 1e-9 &&
    Math.abs(a.drop - b.drop) < 1e-9 &&
    Math.abs(a.cut - b.cut) < 1e-9 &&
    Math.abs(a.light - b.light) < 1e-9 &&
    a.color.every((c, i) => c === b.color[i])
  );
}

function surveyRim(line) {
  // The curve, its texture fit and all projected geometry are independent
  // of the adjacent province's tint. Check only colours when they match.
  const key = JSON.stringify(line.map(([x, y]) => [x, y]));
  const old = coastSections.get(key)?.deref();
  if (old && line.every((p, i) => p[2] === old.line[i][2] && p[3] === old.line[i][3])) return old;
  const edge: ReturnType<typeof rim> & { key: string; line: typeof line; density?: number } = {
    ...rim(line),
    key,
    line,
  };

  for (const [i, p] of edge.parts.entries()) {
    const before = paintedParts.get(partKey(p))?.deref();
    if (
      before &&
      p.part.every(
        ([a, b], j) => sameColumn(a, before.part[j][0]) && sameColumn(b, before.part[j][1]),
      )
    ) {
      edge.parts[i] = before;
      edge.density ??= before.density;
    }
  }
  return edge;
}

// Give each continuous stretch one pixel grid. A new sky province
// should not force every unrelated cliff in the world to be repainted.
function bakeRims(rims, stone, crags) {
  const budget = 14_000_000;
  let area = 0;
  for (const edge of rims) {
    edge.area = edge.parts.reduce((sum, p) => sum + p.area, 0);
    area += edge.area;
  }
  const density = Math.max(1, Math.min(192, Math.floor(Math.sqrt(budget / area))));
  let pixels = 0;
  for (const edge of rims) {
    edge.density ??= density;
    edge.cost = edge.parts.reduce(
      (sum, p) =>
        sum + (p.face ? p.face.canvas.width * p.face.canvas.height : p.area * edge.density ** 2),
      0,
    );
    pixels += edge.cost;
  }
  if (pixels > budget) {
    // Only rebalance stretches that exceed their share. Existing
    // textures can be resampled directly on the same world footprint.
    const excess = (edge) => edge.cost - edge.area * density ** 2;
    for (const edge of [...rims].sort((a, b) => excess(b) - excess(a))) {
      if (pixels <= budget || excess(edge) <= 0) break;
      pixels -= excess(edge);
      edge.density = density;
    }
  }
  const pending: (RimTile & { density: number })[] = [];
  for (const edge of rims) {
    for (const [i, previous] of edge.parts.entries()) {
      if (previous.density === edge.density) continue;
      const p = { ...previous, density: edge.density };
      edge.parts[i] = p;
      if (p.face && previous.density > edge.density) {
        const { canvas: source, w, h } = p.face;
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(w * edge.density);
        canvas.height = Math.ceil(h * edge.density);
        const ctx = terrainContext(canvas);
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
        p.face = { ...p.face, canvas };
      } else pending.push(p);
    }
  }
  // Queue the most expensive strips first to balance the final wave.
  pending.sort((a, b) => b.area * b.density ** 2 - a.area * a.density ** 2);
  return Promise.all(
    pending.map(async (p) => {
      p.face = await cliff(p, p.density, stone, crags);
    }),
  );
}

let surveyId = 0;

export function loadCliffs() {
  return (textures ??= Promise.all([pixelsOf(ledges), pixelsOf(spurs), image(vapour)]));
}

export async function plateEdge(lines: CoastLine[]) {
  const [stone, crags, haze] = await loadCliffs();
  const id = ++surveyId;
  const rims = lines.map((line) => {
    const rim = surveyRim(line);
    return { ...rim, parts: [...rim.parts] };
  });
  const baked = bakeRims(rims, stone, crags);
  const parts = rims.flatMap((r) => r.parts).sort((a, b) => a.y0 - b.y0);
  const path = new Path2D(),
    lip = new Path2D(),
    glints = new Path2D();
  for (const edge of rims) {
    path.addPath(edge.path);
    lip.addPath(edge.lip);
    glints.addPath(edge.glints);
  }
  const faces: CliffFace[] = [];
  const ready = baked.then(() => {
    for (const p of parts) if (p.face) faces.push(p.face);
    if (id !== surveyId) return;
    coastSections.clear();
    paintedParts.clear();
    for (const edge of rims) coastSections.set(edge.key, new WeakRef(edge));
    for (const p of parts) paintedParts.set(partKey(p), new WeakRef(p));
  });
  function draw(ctx: CanvasRenderingContext2D) {
    const { a, d, e, f } = ctx.getTransform();
    const left = -e / a,
      right = (ctx.canvas.width - e) / a;
    const top = -f / d,
      bottom = (ctx.canvas.height - f) / d;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    function stroke(size: number, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.stroke(path);
    }
    ctx.fillStyle = '#554955';
    ctx.shadowColor = '#1a253aaa';
    ctx.shadowBlur = Math.min(20, a * 0.16);
    ctx.fill(lip);
    ctx.shadowBlur = 0;
    ctx.lineWidth = 0.029;
    ctx.strokeStyle = '#f8e5bcac';
    ctx.stroke(glints);
    for (const { canvas, x, y, w, h } of faces) {
      if (x + w <= left || x >= right || y + h <= top || y >= bottom) continue;
      ctx.drawImage(canvas, x, y, w, h);
    }
    for (const { vapours } of rims) {
      for (const { x, y, w, row, night } of vapours) {
        if (
          (x + w) * a + e < 0 ||
          (x - w) * a + e > ctx.canvas.width ||
          (y + 1) * d + f < 0 ||
          (y - 1) * d + f > ctx.canvas.height
        )
          continue;
        ctx.globalAlpha = night ? 0.22 : 0.42;
        ctx.drawImage(
          haze,
          0,
          (row * haze.height) / 8,
          haze.width,
          haze.height / 8,
          x - 0.5 * w,
          y - w * 0.105,
          w,
          w * 0.21,
        );
      }
    }
    ctx.globalAlpha = 1;
    stroke(0.061, '#ffdfa161');
    stroke(0.023, '#2d203a91');
    ctx.restore();
  }
  function depthAt(x: number, y: number) {
    for (const tile of parts) {
      if (x < tile.x0 || x > tile.x1 || y < tile.y0 - 0.05 || y > tile.y1) continue;
      for (const [a, b] of tile.part) {
        const dx = b.x - a.x,
          dy = b.y - a.y;
        const t = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy));
        if (Math.hypot(x - mix(a.x, b.x, t), y - mix(a.y, b.y, t)) < 0.08)
          return mix(a.drop, b.drop, t) * 2.95;
      }
    }
    return 0;
  }
  return { draw, depthAt, ready };
}
