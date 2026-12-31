import type { Point } from '../../../../../screens/worldShaping/terrain/drawing';
import { drawPlates, plate, type Plate, register } from './detail';
import type { IslandCell } from './layout';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { makeBridges } from './bridges';
import cloudSheet from '../../../../../assets/worldShaping/terrain/islands/cloud-depth.webp';
import stoneSheet from '../../../../../assets/worldShaping/terrain/islands/cliffs/limestone-beds.webp';
import { type CliffPoint, makeCliffFace, makeTurningTurf } from './cliffs';
import turfSheet from '../../../../../assets/worldShaping/terrain/islands/cliffs/turning-turf.webp';
import { fromPlane, offsets } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';

interface IslandWorld {
  cells: IslandCell[];
  byKey: Map<string, IslandCell>;
  fits?: (x: number, y: number) => boolean;
  backdrop?: { xy: Point }[];
  sky?: Path2D;
}
export interface CliffPlate extends Plate {
  paper: HTMLCanvasElement;
  coverage: Uint8Array;
  rim: Float32Array;
}
interface ShoreEdge {
  c: IslandCell;
  side: number;
  next: string;
}
export interface Crossing {
  number?: number;
  i: number;
  j: number;
  start: IslandCell;
  end: IslandCell;
  shoreA: Point;
  shoreB: Point;
  span: IslandCell[];
  score: number;
}
const mix = (a, b, t: number) => a + (b - a) * t;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

const blend = (a, b, t: number) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

const at = (i: number) => (i + 6) % 6;

const island = (c) => c?.biome === 'enlightenment' && c.terrain !== 'skyChasm';

const isSky = (c) => c?.biome === 'enlightenment' && c.terrain === 'skyChasm';

const corner = (c, i: number) => [
  c.xy[0] + offsets[at(i)][0],
  c.xy[1] + offsets[at(i)][1] * scenePitch,
];

const pointKey = (p) => Math.round(p[0] * 1000) + ',' + Math.round(p[1] * 1000);

function imperfection([x, y]: number[]) {
  return [
    x +
      0.025 * Math.sin(3.6 * y + 1.93 * x) +
      0.014 * Math.sin(8.1 * x - 5.1 * y) +
      0.007 * Math.cos(22 * x + 9 * y),
    y +
      0.021 * Math.sin(4.3 * x + 1.7 * y) +
      0.012 * Math.cos(7.2 * x - 7.1 * y) +
      0.006 * Math.sin(21 * x + 13 * y),
  ];
}

// The same quadratic is evaluated from either side of a corner. Waterfalls
// use this function to fit their lips to the exact painted bank.
const coasts = new WeakMap();

function registerCoast(ring) {
  const raw = ring.map((e) => corner(e.c, e.side)),
    n = raw.length;
  const point = (i: number) => raw[(i + n) % n];
  let soft = raw.map((p, i) => {
    const a = point(i - 1),
      b = point(i + 1),
      aa = point(i - 2),
      bb = point(i + 2);
    const xx = p[0] * 0.54 + (a[0] + b[0]) * 0.16 + (aa[0] + bb[0]) * 0.07;
    const yy = p[1] * 0.54 + (a[1] + b[1]) * 0.16 + (aa[1] + bb[1]) * 0.07;
    return [
      xx + 0.091 * Math.sin(0.87 * yy + 0.47 * xx),
      yy + 0.075 * Math.sin(0.78 * xx - 0.57 * yy),
    ];
  });
  for (let i = 0; i < n; i++) {
    if (i === 0 && ring[i].c.fitShore) soft = ring[i].c.fitShore(soft, ring);
    const { c, side } = ring[i];
    if (!coasts.has(c)) coasts.set(c, []);
    coasts.get(c)[side] = { soft, i };
  }
}

export function shorelineAt(c: IslandCell, side: number, u = 0.5) {
  const coast = coasts.get(c)?.[side];
  if (coast) {
    const { soft, i } = coast,
      n = soft.length;
    const t = u,
      t2 = t * t,
      t3 = t2 * t;
    const weights = [
      (1 - t) ** 3 / 6,
      (3 * t3 - 6 * t2 + 4) / 6,
      (-3 * t3 + 3 * t2 + 3 * t + 1) / 6,
      t3 / 6,
    ];
    const p = [0, 0];
    for (let j = 0; j < 4; j++) {
      const v = soft[(i + j - 1 + n) % n];
      p[0] += v[0] * weights[j];
      p[1] += v[1] * weights[j];
    }
    return imperfection(p);
  }
  const a = corner(c, side),
    b = corner(c, side + 1);
  const rounding = 0.32;
  let p = blend(a, b, u);
  const first = u < 0.5,
    otherSide = at(side + (first ? -1 : 1));
  // A convex headland can be rounded within its cell. A concave corner
  // belongs to the sky hex, and an atlas endpoint has no adjoining shore.
  if ((u < rounding || u > 1 - rounding) && isSky(c.near[otherSide])) {
    const next = corner(c, side + (first ? -1 : 2));
    const v = first ? a : b,
      other = first ? b : a;
    const t = 0.5 + (0.5 * (first ? u : 1 - u)) / rounding;
    const p0 = blend(v, next, rounding),
      p2 = blend(v, other, rounding);
    p = [
      (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * v[0] + t * t * p2[0],
      (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * v[1] + t * t * p2[1],
    ];
  }
  const phase = p[0] * 5.4 - p[1] * 3.8;
  const inward =
    Math.sin(Math.PI * u) ** 2 * (0.026 + 0.014 * Math.sin(phase) + 0.007 * Math.cos(phase * 2.7));
  return blend(p, c.xy, inward);
}

function polygon(points: number[][], close = true) {
  const path = new Path2D();
  path.moveTo(points[0][0], points[0][1]);
  for (const p of points.slice(1)) path.lineTo(p[0], p[1]);
  if (close) path.closePath();
  return path;
}

function regionLoops(cells, condition) {
  const starts = new Map();
  for (const c of cells)
    for (let side = 0; side < 6; side++) {
      if (condition(c.near[side])) continue;
      const a = corner(c, side),
        b = corner(c, side + 1);
      starts.set(pointKey(a), { c, side, next: pointKey(b) });
    }
  const loops: ShoreEdge[][] = [];
  while (starts.size) {
    const loop: ShoreEdge[] = [];
    let k = starts.keys().next().value;
    while (starts.has(k)) {
      const edge = starts.get(k);
      starts.delete(k);
      loop.push(edge);
      k = edge.next;
    }
    loops.push(loop);
  }
  return loops;
}

function groupsOf(cells) {
  const remaining = new Set(cells),
    groups: IslandCell[][] = [];
  for (const first of cells) {
    if (!remaining.delete(first)) continue;
    const group = [first];
    for (const c of group) for (const n of c.near) if (remaining.delete(n)) group.push(n);
    groups.push(group);
  }
  return groups;
}

export function findCrossings(world: Pick<IslandWorld, 'cells' | 'byKey'>, groups: IslandCell[][]) {
  const shores = groups.map((group) =>
    group
      .filter((c) => c.claimable && c.terrain !== 'isleWater')
      .flatMap((c) =>
        c.near.flatMap((n, side) =>
          isSky(n) ? [{ c, side, p: shorelineAt(c, side), gap: n }] : [],
        ),
      ),
  );
  const coast = world.cells.filter(
    (c) =>
      c.biome !== 'enlightenment' &&
      c.claimable &&
      c.near.some(isSky) &&
      !['river', 'sea', 'lake', 'fateChasm', 'skyChasm'].includes(c.terrain),
  );
  const mainland = shores.length;
  shores.push(
    coast.flatMap((c) =>
      c.near.flatMap((n, side) => (isSky(n) ? [{ c, side, p: shorelineAt(c, side), gap: n }] : [])),
    ),
  );
  const options: Crossing[] = [];
  const boxes = shores.map((shore) => {
    let l = Infinity,
      t = Infinity,
      r = -Infinity,
      b = -Infinity;
    for (const {
      p: [x, y],
    } of shore) {
      l = Math.min(l, x);
      r = Math.max(r, x);
      t = Math.min(t, y);
      b = Math.max(b, y);
    }
    return { l, r, t, b };
  });
  for (let i = 0; i < shores.length; i++)
    for (let j = i + 1; j < shores.length; j++) {
      const aBox = boxes[i],
        bBox = boxes[j];
      if (
        aBox.l - bBox.r > 11.8 ||
        bBox.l - aBox.r > 11.8 ||
        aBox.t - bBox.b > 11.8 ||
        bBox.t - aBox.b > 11.8
      )
        continue;
      let best;
      for (const a of shores[i])
        for (const b of shores[j]) {
          const dx = b.p[0] - a.p[0],
            dy = b.p[1] - a.p[1],
            len = Math.hypot(dx, dy);
          if (len < 0.45 || len > 11.8) continue;
          const facing = (s, v: number) =>
            (((s.p[0] - s.c.xy[0]) * dx + ((s.p[1] - s.c.xy[1]) * dy) / (scenePitch * scenePitch)) *
              v) /
            len;
          if (facing(a, 1) < 0.39 || facing(b, -1) < 0.39) continue;
          const score =
            len +
            (Math.abs(dy) / len) * 0.78 +
            [a, b].reduce(
              (sum, e) =>
                sum + (e.c.terrain === 'isleWater' ? 4 : e.c.terrain === 'forest' ? 0.79 : 0),
              0,
            );
          if (best && best.score <= score) continue;
          const span = new Set<IslandCell>();
          let clear = true;
          const steps = Math.ceil(len / 0.1);
          for (let k = 1; k < steps; k++) {
            const p = blend(a.p, b.p, k / steps);
            const cell = world.byKey.get(fromPlane(p[0], p[1] / scenePitch));
            if (cell === a.c || cell === b.c) continue;
            if (!cell || !isSky(cell)) {
              clear = false;
              break;
            }
            span.add(cell);
          }
          if (clear && span.size)
            best = { i, j, score, start: a.c, end: b.c, shoreA: a.p, shoreB: b.p, span: [...span] };
        }
      if (best) options.push(best);
    }
  const roots = shores.map((_, i) => i),
    crossings: Crossing[] = [];
  function root(i: number) {
    while (roots[i] !== i) i = roots[i];
    return i;
  }
  for (const e of options.sort((a, b) => a.score - b.score)) {
    const a = root(e.i),
      b = root(e.j);
    if (a === b) continue;
    // A single old coast road leads into the chain of island footbridges.
    if (e.j === mainland && crossings.some((c) => c.j === mainland)) continue;
    roots[a] = b;
    crossings.push(e);
  }
  return crossings;
}

async function loadImage(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

const samples = 18;

function sampled(c: IslandCell, side: number, reverse = false) {
  return Array.from({ length: samples }, (_, i: number) =>
    shorelineAt(c, side, reverse ? 1 - i / samples : i / samples),
  );
}

function skyBoundary(e) {
  const n = e.c.near[e.side];
  return n && n.biome !== 'enlightenment'
    ? sampled(n, at(e.side + 3), true)
    : [corner(e.c, e.side)];
}

export function frontFaces(
  points: CliffPoint[],
  stone: HTMLImageElement,
  seed: number,
  closed: boolean,
  mainland: boolean,
  fits?: (x: number, y: number) => boolean,
  density?: number,
) {
  const xs = points.map((p) => p[0]),
    left = Math.min(...xs),
    right = Math.max(...xs);
  const width = right - left;
  const geology = {
    front: -Infinity,
    fits,
    width,
    centre: left + width * (0.4 + 0.19 * Math.sin(seed * 84.16)),
    start: closed ? null : points[0],
    end: closed ? null : points.at(-1),
  };
  const pieces: CliffPlate[] = [];

  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    if (a[0] >= geology.centre && b[0] < geology.centre)
      geology.front = Math.max(
        geology.front,
        mix(a[1], b[1], (geology.centre - a[0]) / (b[0] - a[0])),
      );
  }
  const edges = closed ? points.length : points.length - 1;
  const front = Array.from(
    { length: edges },
    (_, i) => points[i][0] - points[(i + 1) % points.length][0] > 0.00001,
  );
  const start = closed ? Math.max(0, front.indexOf(false)) : 0;
  let run: CliffPoint[] = [];
  function flush() {
    if (!run.length) return;
    const face = density
      ? makeCliffFace(run, stone, seed, mainland, geology, density)
      : plate(makeCliffFace, run, stone, seed, mainland, geology);
    if (face) pieces.push(face);
    run = [];
  }
  for (let j = 0; j < edges; j++) {
    const i = (start + j) % edges;
    if (front[i]) {
      if (!run.length) run.push(points[i]);
      run.push(points[(i + 1) % points.length]);
    } else flush();
  }
  flush();
  return pieces;
}

function cloudBackdrop(clouds, cells, openSides, skyPath, fadeAtRim) {
  const left = Math.min(...cells.map((c) => c.xy[0])) - 1,
    right = Math.max(...cells.map((c) => c.xy[0])) + 1;
  const top = Math.min(...cells.map((c) => c.xy[1])) - 1,
    bottom = Math.max(...cells.map((c) => c.xy[1])) + 1;
  // Project the lower deck independently of the terrain. Approaching the
  // islands cannot take the camera closer than their altitude above the clouds.
  const density = Math.min(clouds.width / (right - left), clouds.height / (bottom - top));
  const mirrored = document.createElement('canvas');
  mirrored.width = clouds.width * 2;
  mirrored.height = clouds.height * 2;
  const brush = terrainContext(mirrored);
  for (const sx of [1, -1])
    for (const sy of [1, -1]) {
      brush.setTransform(sx, 0, 0, sy, sx < 0 ? mirrored.width : 0, sy < 0 ? mirrored.height : 0);
      brush.drawImage(clouds, 0, 0);
    }
  const pattern = brush.createPattern(mirrored, 'repeat');
  if (!pattern) throw new Error('Missing island pattern.');
  const w = right - left,
    h = bottom - top;
  // This mask stays in map space. Distances are measured to the actual
  // uncharted boundary, including the rounded junction between two sides.
  const mask = document.createElement('canvas');
  mask.width = Math.ceil(w * 28);
  mask.height = Math.ceil(h * 28);
  const ink = terrainContext(mask),
    field = ink.createImageData(mask.width, mask.height);
  field.data.fill(255);
  const fade = 2.08,
    sx = mask.width / w,
    sy = mask.height / h;
  for (const { c, side } of openSides) {
    const a = corner(c, side),
      b = corner(c, side + 1),
      dx = b[0] - a[0],
      dy = b[1] - a[1];
    const x0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - fade - left) * sx));
    const x1 = Math.min(mask.width, Math.ceil((Math.max(a[0], b[0]) + fade - left) * sx));
    const y0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - fade - top) * sy));
    const y1 = Math.min(mask.height, Math.ceil((Math.max(a[1], b[1]) + fade - top) * sy));
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const px = left + (x + 0.5) / sx - a[0],
          py = top + (y + 0.5) / sy - a[1];
        const u = clamp((px * dx + py * dy) / (dx * dx + dy * dy), 0, 1);
        const t = Math.min(1, Math.hypot(px - u * dx, py - u * dy) / fade);
        const i = (y * mask.width + x) * 4 + 3;
        field.data[i] = Math.min(field.data[i], 255 * t * t * (3 - 2 * t));
      }
  }
  ink.putImageData(field, 0, 0);
  return (ctx: CanvasRenderingContext2D, nav) => {
    const halfW = nav.w / (2 * nav.scale),
      halfH = nav.h / (2 * nav.scale);

    const ratio = 1 / (1 + nav.scale / (density * 1.4));
    const unit = (1.35 * ratio) / density;
    const ox = nav.x + ((right + left) * 0.5 - nav.x) * ratio - clouds.width * unit * 0.5;
    const oy = nav.y + ((bottom + top) * 0.5 - nav.y) * ratio - clouds.height * unit * 0.5;
    ctx.save();
    ctx.clip(skyPath, 'evenodd');
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(unit, unit);
    ctx.fillStyle = pattern;
    ctx.fillRect(
      (nav.x - halfW - ox) / unit,
      (nav.y - halfH - oy) / unit,
      (2 * halfW) / unit,
      (2 * halfH) / unit,
    );
    ctx.restore();
    ctx.fillStyle = 'rgba(163,199,203,.32)';
    ctx.fillRect(nav.x - halfW, nav.y - halfH, 2 * halfW, 2 * halfH);
    if (fadeAtRim) {
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(mask, left, top, w, h);
    }
    ctx.restore();
  };
}

let islandArt: Promise<HTMLImageElement[]> | undefined;
export async function makeIsles(world: IslandWorld) {
  const cells = world.cells.filter((c) => c.biome === 'enlightenment'),
    groups = groupsOf(cells.filter(island));
  const rings = groups.flatMap((group) =>
    regionLoops(group, island).map((ring) => ({ group, ring })),
  );
  for (const { ring } of rings) registerCoast(ring);
  const [clouds, stone, turf] = await (islandArt ??= Promise.all([
    loadImage(cloudSheet),
    loadImage(stoneSheet),
    loadImage(turfSheet),
  ]));
  const landPath = new Path2D(),
    region = new Path2D(),
    mainlandTopPath = new Path2D(),
    meadowTopPath = new Path2D();
  const turfPath = new Path2D();
  const plates: CliffPlate[] = [],
    contacts: Plate[] = [],
    openSides: ShoreEdge[] = [];
  function rimContacts(edges) {
    for (const { c, side } of edges) {
      const pts = [...sampled(c, side), shorelineAt(c, side, 1)];
      if (pts[pts.length - 1][0] - pts[0][0] < 0.02) continue;
      const contact = plate(makeTurningTurf, pts, turf, c.q * 33 + c.r * 7 + side);
      if (contact) contacts.push(contact);
    }
  }
  for (const loop of regionLoops(cells, (c) => c?.biome === 'enlightenment')) {
    region.addPath(polygon(loop.flatMap(skyBoundary)));
    for (const e of loop) if (!e.c.near[e.side]) openSides.push(e);
  }
  for (const { group, ring } of rings) {
    const points = ring.flatMap((e) =>
      sampled(e.c, e.side).map(([x, y]): [number, number] => [x, y]),
    );
    landPath.addPath(polygon(points));
    rimContacts(ring);
    plates.push(
      ...frontFaces(points, stone, group[0].q * 17 + group[0].r, true, false, world.fits),
    );
  }
  const mainland = world.cells.filter(
    (c) => c.biome !== 'enlightenment' && c.hasGround !== false && c.near.some(isSky),
  );
  for (const c of mainland.filter(
    (c) => c.scenery?.meadow && !['river', 'lake', 'sea'].includes(c.terrain),
  )) {
    rimContacts(c.near.flatMap((n, side) => (isSky(n) ? [{ c, side }] : [])));
  }
  for (const c of world.cells.filter((c) => c.coastalMeadow || mainland.includes(c))) {
    const outline: number[][] = [];
    for (let side = 0; side < 6; side++) {
      if (isSky(c.near[side])) {
        const line = [...sampled(c, side), shorelineAt(c, side, 1)];
        outline.push(...line);
      } else outline.push(corner(c, side));
    }
    const cap = polygon(outline);
    mainlandTopPath.addPath(cap);
    if (c.scenery?.meadow) turfPath.addPath(cap);
    if (c.coastalMeadow) meadowTopPath.addPath(cap);
  }
  // Follow each uninterrupted stretch of the main continent touching the
  // cloud sea. Interior hexes and the outer world edge produce no cliff.
  for (const loop of regionLoops(mainland, (n) => !!n && mainland.includes(n))) {
    const off = loop.findIndex((e) => !isSky(e.c.near[e.side]));
    let chain: CliffPoint[] = [];
    const flush = () => {
      if (chain.length) {
        plates.push(...frontFaces(chain, stone, 85, false, true));
        chain = [];
      }
    };
    for (let j = 0; j < loop.length; j++) {
      const { c, side } = loop[(j + Math.max(0, off)) % loop.length];
      if (!isSky(c.near[side])) {
        flush();
        continue;
      }
      if (chain.length) chain.pop();
      const sidePoints = [...sampled(c, side), shorelineAt(c, side, 1)];
      chain.push(...sidePoints.map(([x, y]): CliffPoint => [x, y, c.scenery?.cliff?.mineral]));
    }
    flush();
  }
  const skyPath = new Path2D(region);
  skyPath.addPath(landPath);
  turfPath.addPath(landPath);
  const crossings = findCrossings(world, groups),
    { drawBridges, crossingPath } = await makeBridges(crossings, skyPath, plates);
  const drawSky = world.backdrop
    ? cloudBackdrop(clouds, world.backdrop, [], world.sky, false)
    : undefined;
  plates.sort((a, b) => a.y - b.y);
  register(plates, contacts);
  // Draw the opaque parts of closer islands into a waterfall's depth mask.
  // A single cliff may run both behind and in front of the outlet.
  function drawNearCliffs(ctx: CanvasRenderingContext2D, bounds, nearY) {
    for (const p of plates) {
      if (
        p.x >= bounds.r ||
        p.x + p.width <= bounds.x ||
        p.y >= bounds.b ||
        p.y + p.height <= bounds.y
      )
        continue;
      const unit = p.width / p.paper.width,
        cut = (nearY - p.y) / unit;
      const left = Math.max(0, Math.floor((bounds.x - p.x) / unit)),
        right = Math.min(p.rim.length, Math.ceil((bounds.r - p.x) / unit));
      let start;
      for (let i = left; i <= right; i++) {
        if (i < right && p.rim[i] > cut) {
          if (start === undefined) start = i;
          continue;
        }
        if (start === undefined) continue;
        const width = i - start;
        ctx.drawImage(
          p.paper,
          start,
          0,
          width,
          p.paper.height,
          p.x + start * unit,
          p.y,
          width * unit,
          p.height,
        );
        start = undefined;
      }
    }
  }
  function cliffDepthAt(x: number, y: number) {
    let deepest = 0;
    for (const plate of plates) {
      if (
        x < plate.x ||
        x >= plate.x + plate.width ||
        y < plate.y - 0.025 ||
        y > plate.y + plate.height
      )
        continue;
      const { paper } = plate,
        units = paper.height / plate.height;
      const column = Math.floor(((x - plate.x) * paper.width) / plate.width);
      const rim = Math.max(0, Math.floor((y - plate.y) * units));
      if (rim >= paper.height) continue;
      let last = -1;
      for (let row = 0; rim + row < paper.height && row - last <= 0.035 * units; row++) {
        if (plate.coverage[(rim + row) * paper.width + column] > 64) last = row;
      }
      if (last >= 0) deepest = Math.max(deepest, plate.y + (rim + last + 1) / units - y);
    }
    return deepest;
  }
  return {
    plates,
    landPath,
    skyPath,
    crossings,
    mainlandTopPath,
    meadowTopPath,
    drawSky,
    crossingPath,
    drawRims(ctx: CanvasRenderingContext2D) {
      ctx.save();
      ctx.clip(skyPath, 'evenodd');
      drawPlates(ctx, plates);
      ctx.restore();
      ctx.save();
      ctx.clip(turfPath);
      drawPlates(ctx, contacts);
      ctx.restore();
    },
    drawBridges,
    cliffDepthAt,
    drawNearCliffs,
  };
}
