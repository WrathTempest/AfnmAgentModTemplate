import type {
  PaintCell,
  TerrainSurvey,
} from '../../../../../screens/worldShaping/terrain/province';
import type { Position } from '../../../../../types/breakthrough';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import slateURL from '../../../../../assets/worldShaping/terrain/stitchwork/materials/formation-slate.webp';
import {
  across,
  fromPlane,
  offsets,
  random,
} from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';

interface ShelfEdge {
  p: Position;
  dir: Position;
  normal: Position;
  loop: number;
  len: number;
  s: number;
}
interface Thread {
  a: Position;
  b: Position;
  mid: Position;
  hairs: { end: Position; bow: number; lift: number }[];
  phase: number;
}
const clamp = (v: number, lo, hi) => Math.max(lo, Math.min(v, hi));

const mix = (a, b, t: number) => a + (b - a) * t;

const tau = 2 * Math.PI;

const length = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

const step = 0.12;

function pencil(
  ctx: CanvasRenderingContext2D,
  points: Position[],
  color: string,
  width: number,
  closed = false,
) {
  if (!points.length) return;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
  if (closed) ctx.closePath();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function nearSegment(x: number, y: number, a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const t = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(x - a.x - t * dx, y - a.y - t * dy);
}

function components(cells: PaintCell[]) {
  const remaining = new Map(cells.map((c) => [c.key, c]));
  const groups: PaintCell[][] = [];
  for (const first of cells) {
    if (!remaining.delete(first.key)) continue;
    const group = [first];
    for (const current of group) {
      for (const [q, r] of across) {
        const key = current.q + q + ',' + (current.r + r);
        const other = remaining.get(key);
        if (other) {
          remaining.delete(key);
          group.push(other);
        }
      }
    }
    groups.push(group);
  }
  return groups;
}

// A connected bed of slate follows the footprint. A shearing channel cuts
// through it across cell boundaries, opening a dark floor between intact shelves.
function makeField(group: PaintCell[]) {
  const first = group[0],
    keys = new Map(group.map((c) => [c.key, c]));
  const phase = random(first, 62) * tau;
  const angle = -0.64 + random(first, 109) * 1.22;
  const cs = Math.cos(angle),
    sn = Math.sin(angle);
  const local = new Map<string, Position>(
    group.map((c) => [
      c.key,
      {
        x: c.xy[0] + (random(c, 43) - 0.5) * 0.31,
        y: c.xy[1] / scenePitch + (random(c, 64) - 0.5) * 0.35,
      },
    ]),
  );
  const points = [...local.values()];
  const origin = points.reduce(
    (a, p) => ({ x: a.x + p.x / points.length, y: a.y + p.y / points.length }),
    { x: 0, y: 0 },
  );
  const boundary: Position[][] = [];
  for (const c of group)
    for (let i = 0; i < 6; i++) {
      const other = c.near[i];
      if (other && keys.has(other.key)) continue;
      const corners = [offsets[i], offsets[(i + 1) % 6]].map(([dx, dz]) => ({
        x: c.xy[0] + dx,
        y: c.xy[1] / scenePitch + dz,
      }));
      boundary.push(corners);
    }
  const spans: Position[][] = [];
  for (const c of group) {
    const a = local.get(c.key);
    for (const [dq, dr] of across) {
      const k = c.q + dq + ',' + (c.r + dr);
      const b = local.get(k);
      if (k > c.key && a && b) spans.push([a, b]);
    }
  }
  if (!spans.length) spans.push([points[0], points[0]]);
  const bounds = {
    left: Math.min(...points.map((p) => p.x)) - 1.65,
    right: Math.max(...points.map((p) => p.x)) + 1.65,
    top: (Math.min(...points.map((p) => p.y)) - 1.65) * scenePitch,
    bottom: (Math.max(...points.map((p) => p.y)) + 1.85) * scenePitch,
  };
  function field(x: number, y: number) {
    const z = y / scenePitch,
      dx = x - origin.x,
      dz = z - origin.y;
    const u = dx * cs + dz * sn,
      v = -dx * sn + dz * cs;
    const broad =
      0.12 * Math.sin(x * 2.13 + z * 0.74 + phase) + 0.11 * Math.cos(z * 2.42 - x * 0.83);
    const grain = 0.048 * Math.sin(x * 5.1 - z * 3.9 + phase) + 0.028 * Math.cos(z * 8.6 + x * 2.4);
    let d = Infinity;
    for (const [a, b] of spans) d = Math.min(d, nearSegment(x, z, a, b));
    const bed = 1.02 - d + broad * 0.57 + grain * 0.45;
    const stepBack = clamp(
      (Math.sin(x * 2.17 - z * 0.27 + phase) + 0.34 * Math.cos(z * 1.37 + x * 1.12)) * 4,
      -1,
      1,
    );
    const distanceToEdge =
      bed - 0.31 + 0.22 * Math.sin(1.41 * x + 1.04 * z + phase) + grain + 0.115 * stepBack;
    const s = v + 0.63 * Math.sin(0.96 * u + phase) + 0.27 * Math.sin(u * 1.94 + phase * 0.43);
    const spacing = 4.5 + 0.38 * Math.cos(phase);
    const toCut = Math.abs(s - Math.round(s / spacing) * spacing);
    const halfWidth = 0.37 + 0.19 * Math.sin(0.98 * u + phase) + grain * 0.62;
    // On isolated ground let the rock break away at one end instead of
    // bisecting a single small outcrop.
    const notch = group.length < 3 ? Math.max(toCut - halfWidth, 0.38 - u) : toCut - halfWidth;
    if (!keys.has(fromPlane(x, z))) return [-1, -1];
    let margin = Infinity;
    for (const [a, b] of boundary) margin = Math.min(margin, nearSegment(x, z, a, b));
    return [Math.min(bed, margin), Math.min(distanceToEdge, notch, margin - 0.16)];
  }
  return { bounds, field, first };
}

function simplify(points: Position[], tolerance: number) {
  if (points.length <= 3) return points;
  let farthest = 0,
    offset = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i],
      d = nearSegment(p.x, p.y, points[0], points.at(-1));
    if (d > farthest) {
      farthest = d;
      offset = i;
    }
  }
  if (farthest <= tolerance) return [points[0], points.at(-1)];
  return simplify(points.slice(0, offset + 1), tolerance)
    .slice(0, -1)
    .concat(simplify(points.slice(offset), tolerance));
}

function contours(bounds, field: (x: number, y: number) => number[]) {
  const sx = step,
    sy = step * scenePitch;
  const w = Math.ceil((bounds.right - bounds.left) / sx) + 1,
    h = Math.ceil((bounds.bottom - bounds.top) / sy) + 1;
  const values = Array.from({ length: w * h }, (_, i: number) =>
    field(bounds.left + (i % w) * sx, bounds.top + Math.floor(i / w) * sy),
  );
  return [0, 1].map((level) => {
    const links = new Map(),
      points = new Map();
    for (let j = 0; j < h - 1; j++)
      for (let i = 0; i < w - 1; i++) {
        const a = i + j * w,
          corners = [a, a + 1, a + w + 1, a + w];
        const cross: number[] = [];
        for (let side = 0; side < 4; side++) {
          const p = corners[side],
            q = corners[(side + 1) % 4],
            vp = values[p][level],
            vq = values[q][level];
          if (vp > 0 === vq > 0) continue;
          const k = Math.min(p, q) * 2 + (Math.abs(p - q) === w ? 1 : 0);
          if (!points.has(k)) {
            const t = vp / (vp - vq);
            points.set(k, {
              x: bounds.left + mix(p % w, q % w, t) * sx,
              y: bounds.top + mix(Math.floor(p / w), Math.floor(q / w), t) * sy,
            });
          }
          cross.push(k);
        }
        for (let n = 0; n + 1 < cross.length; n += 2) {
          const u = cross[n],
            v = cross[n + 1];
          if (!links.has(u)) links.set(u, []);
          if (!links.has(v)) links.set(v, []);
          links.get(u).push(v);
          links.get(v).push(u);
        }
      }
    const loops: Position[][] = [];
    for (const start of links.keys()) {
      const line: Position[] = [];
      let current = start;
      while (current !== undefined && links.has(current)) {
        line.push(points.get(current));
        const adjacent = links.get(current);
        links.delete(current);
        current = adjacent.find((k) => links.has(k));
      }
      if (line.length < 8) continue;
      // Simplify opposite halves independently so the closing seam also has a
      // proper pair of endpoints. Retain corners at the changes in fracture.
      const middle = Math.floor(line.length / 2);
      const outline = simplify(line.slice(0, middle + 1), 0.032)
        .slice(0, -1)
        .concat(simplify([...line.slice(middle), line[0]], 0.032).slice(0, -1));
      const area =
        outline.reduce((sum, p, i) => {
          const n = outline[(i + 1) % outline.length];
          return sum + p.x * n.y - p.y * n.x;
        }, 0) / 2;
      if (Math.abs(area) < 0.045) continue;
      // Screen-clockwise makes inward and outward sides stable on every rim.
      if (area < 0) outline.reverse();
      loops.push(outline);
    }
    return loops;
  });
}

function path(points: Position[]) {
  const out = new Path2D();
  out.moveTo(points[0].x, points[0].y);
  for (const p of points.slice(1)) out.lineTo(p.x, p.y);
  out.closePath();
  return out;
}

async function pigment() {
  const image = new Image();
  image.src = slateURL;
  await image.decode();
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = terrainContext(c, { willReadFrequently: true });
  g.drawImage(image, 0, 0, 512, 512);
  const pixels = g.getImageData(0, 0, 512, 512),
    d = pixels.data;
  for (let k = 0; k < d.length; k += 4) {
    d[k] = clamp(128 + (d[k] - 72) * 2.25, 43, 236);
    d[k + 1] = clamp(128 + (d[k + 1] - 69) * 2.25, 43, 236);
    d[k + 2] = clamp(128 + (d[k + 2] - 75) * 2.25, 43, 236);
  }
  g.putImageData(pixels, 0, 0);
  const tile = document.createElement('canvas');
  tile.width = tile.height = 1024;
  const ctx = terrainContext(tile);
  for (const dx of [0, 1])
    for (const dy of [0, 1]) {
      ctx.save();
      ctx.translate(dx * 1024, dy * 1024);
      ctx.scale(1 - 2 * dx, 1 - 2 * dy);
      ctx.drawImage(c, 0, 0);
      ctx.restore();
    }
  return tile;
}

function paintStone(ctx: CanvasRenderingContext2D, shape, tone, pattern, strength: number, bounds) {
  ctx.fillStyle = tone;
  ctx.fill(shape, 'evenodd');
  ctx.save();
  ctx.clip(shape, 'evenodd');
  ctx.globalCompositeOperation = 'soft-light';
  ctx.globalAlpha = strength;
  ctx.fillStyle = pattern;
  ctx.fillRect(bounds.left, bounds.top, bounds.right - bounds.left, bounds.bottom - bounds.top);
  ctx.restore();
}

function splitmix(seed: number) {
  let value = seed | 0;
  return () => {
    value = (value + 0x9e3779b9) | 0;
    let h = Math.imul(value ^ (value >>> 16), 0x21f0aaad);
    h = Math.imul(h ^ (h >>> 15), 0x735a2d97);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  };
}

function carve(
  ctx: CanvasRenderingContext2D,
  p: Position,
  dir: Position,
  inward: Position,
  rng: () => number,
) {
  // Broken rectilinear inlay turns in from an exposed edge. The narrow double
  // turn and occasional inset block echo the ochre tracery in the Domain.
  const side = rng() < 0.5 ? -1 : 1;
  const xy = (u: number, v: number) => ({
    x: p.x + dir.x * u * side + inward.x * v,
    y: p.y + dir.y * u * side + inward.y * v,
  });
  const w = 0.23 + rng() * 0.48,
    rise = 0.12 + rng() * 0.16;
  const main = [
    xy(-w * 0.31, 0.014),
    xy(-w * 0.31, 0.068),
    xy(0, 0.078),
    xy(0.05, rise),
    xy(w * 0.68, rise),
    xy(w * 0.73, rise * 1.27),
    xy(w, rise * 1.23),
  ];
  pencil(ctx, main, 'rgba(151,117,73,.84)', 0.023);
  pencil(ctx, main.slice(2, 6), '#c7a871', 0.01);
  if (rng() < 0.62)
    pencil(
      ctx,
      [
        xy(w * 0.15, rise),
        xy(w * 0.15, rise + 0.09),
        xy(w * 0.45, rise + 0.09),
        xy(w * 0.45, rise),
      ],
      '#b89b6e',
      0.012,
    );
  if (rng() < 0.56)
    pencil(
      ctx,
      [xy(-0.06, rise + 0.1), xy(w * 0.6, rise + 0.1), xy(w * 0.62, rise + 0.15)],
      'rgba(192,161,108,.59)',
      0.009,
    );
}

function shelfRings(loops) {
  const rings = loops.map((loop) => ({ loop, top: path(loop), inside: [] }));
  const probe = terrainContext(document.createElement('canvas'));
  for (const r of rings)
    r.inside = rings.filter(
      (other) => r !== other && probe.isPointInPath(other.top, r.loop[0].x, r.loop[0].y),
    );
  return rings
    .filter((r) => r.inside.length % 2 === 0)
    .map((outer) => [
      outer.loop,
      ...rings
        .filter((r) => r.inside.length === outer.inside.length + 1 && r.inside.includes(outer))
        .map((r) => r.loop.slice().reverse()),
    ]);
}

function shelf(
  ctx: CanvasRenderingContext2D,
  rings,
  i: number,
  pattern,
  rng: () => number,
  bounds,
) {
  const loop = rings[0],
    top = new Path2D(),
    depth = 0.055 + rng() * 0.032;
  for (const ring of rings) top.addPath(path(ring));
  const face = new Path2D(top);
  face.addPath(top, new DOMMatrix().translate(0.018, depth));
  ctx.save();
  ctx.translate(0.055, depth + 0.061);
  ctx.fillStyle = 'rgba(45,39,50,.24)';
  ctx.fill(top);
  ctx.restore();
  ctx.save();
  ctx.translate(0.035, depth + 0.028);
  ctx.fillStyle = 'rgba(43,37,49,.43)';
  ctx.fill(top);
  ctx.restore();
  ctx.fillStyle = '#504a55';
  ctx.fill(face);
  for (const ring of rings)
    for (let k = 0; k < ring.length; k++) {
      const a = ring[k],
        b = ring[(k + 1) % ring.length],
        dx = b.x - a.x;
      if (dx >= 0.02) continue;
      const rngShade = rng();
      const side = path([
        a,
        b,
        { x: b.x + 0.018, y: b.y + depth },
        { x: a.x + 0.018, y: a.y + depth },
      ]);
      ctx.fillStyle = rngShade < 0.32 ? '#6c6470' : rngShade < 0.72 ? '#605965' : '#776c72';
      ctx.fill(side);
      if (rngShade < 0.48)
        pencil(
          ctx,
          [
            { x: a.x + 0.006, y: a.y + 0.012 },
            { x: a.x + 0.013, y: a.y + depth * 0.79 },
          ],
          '#433e49',
          0.016,
        );
      if (rngShade > 0.64)
        pencil(
          ctx,
          [
            { x: mix(a.x, b.x, 0.24), y: mix(a.y, b.y, 0.24) + depth * 0.52 },
            { x: mix(a.x, b.x, 0.76), y: mix(a.y, b.y, 0.76) + depth * 0.5 },
          ],
          '#93838a',
          0.009,
        );
    }
  const wash = ctx.createLinearGradient(bounds.left, bounds.top, bounds.right, bounds.bottom);
  const value = Math.round(rng() * 8);
  wash.addColorStop(0, `rgb(${117 + value},${110 + value},${126 + value})`);
  wash.addColorStop(0.55, `rgb(${105 + value},${100 + value},${116 + value})`);
  wash.addColorStop(1, `rgb(${113 + value},${107 + value},${119 + value})`);
  paintStone(ctx, top, wash, pattern, 0.79, bounds);
  ctx.save();
  ctx.clip(top);
  const left = Math.min(...loop.map((v) => v.x)),
    right = Math.max(...loop.map((v) => v.x));
  const north = Math.min(...loop.map((v) => v.y)),
    south = Math.max(...loop.map((v) => v.y));
  for (let n = 0; n < (right - left) * (south - north) * 1.2; n++) {
    const x = mix(left, right, rng()),
      y = mix(north, south, rng());
    const angle = rng() * Math.PI,
      sn = Math.sin(angle) * scenePitch,
      cs = Math.cos(angle),
      span = 0.28 + rng() * 0.72;
    const pts = [
      { x, y },
      { x: x + 0.18 * cs + 0.025, y: y + 0.18 * sn },
      { x: x + 0.3 * cs, y: y + 0.3 * sn + 0.046 },
      { x: x + span * cs, y: y + span * sn + 0.035 },
    ];
    pencil(ctx, pts, 'rgba(66,59,76,.25)', 0.009 + rng() * 0.006);
    if (rng() < 0.34)
      pencil(
        ctx,
        [pts[2], { x: pts[2].x - 0.12 * sn, y: pts[2].y + 0.12 * cs }],
        'rgba(72,63,78,.28)',
        0.01,
      );
  }
  ctx.restore();
  // A varied, partial rim lets some stone faces dissolve into the filaments.
  const edges: ShelfEdge[] = [];
  let travel = 0,
    nextCarve = 0.22 + rng() * 0.76;
  for (const ring of rings)
    for (let k = 0; k < ring.length; k++) {
      const a = ring[k],
        b = ring[(k + 1) % ring.length],
        len = length(a, b) || 1;
      const dir = { x: (b.x - a.x) / len, y: (b.y - a.y) / len },
        inward = { x: -dir.y, y: dir.x };
      const m = { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 },
        s = Math.sin(travel * 2.85 + i * 2.3);
      pencil(
        ctx,
        [a, b],
        s > 0.0 ? '#b6976b' : s > -0.58 ? '#99836c' : '#928996',
        0.013 + 0.008 * rng(),
      );
      if (s > 0.52) {
        const shift = 0.023 + 0.034 * rng();
        const rim = [{ x: mix(a.x, b.x, 0.08), y: mix(a.y, b.y, 0.08) }, b].map((p) => ({
          x: p.x + inward.x * shift,
          y: p.y + inward.y * shift,
        }));
        pencil(ctx, rim, 'rgba(212,175,117,.76)', 0.01 + 0.005 * rng());
      }
      if (travel >= nextCarve && len > 0.15) {
        ctx.save();
        ctx.clip(top);
        carve(ctx, m, dir, inward, rng);
        ctx.restore();
        nextCarve = travel + 1.29 + rng() * 2.9;
      }
      edges.push({ p: m, dir, normal: { x: -inward.x, y: -inward.y }, loop: i, len, s: travel });
      travel += len;
    }
  return edges;
}

function glint(ctx: CanvasRenderingContext2D, p: Position, size: number, light: number) {
  const radius = size * 5.3;
  const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
  glow.addColorStop(0, `rgba(236,227,255,${light * 0.9})`);
  glow.addColorStop(0.19, `rgba(181,165,255,${light * 0.65})`);
  glow.addColorStop(1, 'rgba(146,132,239,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(p.x - radius, p.y - radius, 2 * radius, 2 * radius);
  ctx.fillStyle = `rgba(254,249,255,${light})`;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, size, size * 0.78, 0, 0, tau);
  ctx.fill();
  pencil(
    ctx,
    [
      { x: p.x - size * 1.9, y: p.y + size * 0.18 },
      { x: p.x + size * 2.3, y: p.y - size * 0.25 },
    ],
    `rgba(237,228,255,${light * 0.86})`,
    size * 0.33,
  );
}

// Every bundle starts and finishes on painted stone. Each hair can settle on
// a different point of the receiving edge, so its fan has a visible direction.
function strands(ctx: CanvasRenderingContext2D, line: Thread, t: number) {
  const { a, b, phase, hairs } = line;
  const scale = ctx.getTransform().a;
  for (const [i, hair] of hairs.entries()) {
    const { end, bow, lift } = hair,
      dx = end.x - a.x,
      dy = end.y - a.y;
    const span = Math.hypot(dx, dy),
      nx = -dy / span,
      ny = dx / span;
    const sway = 0.016 * Math.sin(t * 0.49 + phase + i * 0.42);
    const first = {
      x: a.x + dx * 0.3 + nx * (bow + sway),
      y: a.y + dy * 0.3 + ny * (bow + sway) - lift,
    };
    const last = {
      x: end.x - dx * 0.28 + nx * (bow * 0.55 - sway),
      y: end.y - dy * 0.28 + ny * (bow * 0.55 - sway) + lift * 0.2,
    };
    const ink = ctx.createLinearGradient(a.x, a.y, end.x, end.y);
    ink.addColorStop(0, i === 0 ? '#fff3ff' : 'rgba(242,231,255,.83)');
    ink.addColorStop(0.4, i === 0 ? 'rgba(226,215,243,.91)' : 'rgba(215,202,237,.51)');
    ink.addColorStop(1, i === 0 ? '#f6eaff' : 'rgba(239,226,253,.76)');
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.bezierCurveTo(first.x, first.y, last.x, last.y, end.x, end.y);
    ctx.lineWidth = Math.max(
      i === 0 ? 0.019 : 0.012,
      Math.min(0.032, (i === 0 ? 1.12 : 0.77) / scale),
    );
    ctx.strokeStyle = ink;
    ctx.stroke();
    if (i === 0) {
      const u = (t * 0.084 + phase / tau) % 1,
        v = 1 - u;
      const point = {
        x: v ** 3 * a.x + 3 * v * v * u * first.x + 3 * v * u * u * last.x + u ** 3 * end.x,
        y: v ** 3 * a.y + 3 * v * v * u * first.y + 3 * v * u * u * last.y + u ** 3 * end.y,
      };
      glint(ctx, point, 0.013, 0.68 * Math.sin(Math.PI * u) ** 2);
    }
  }
  glint(ctx, a, 0.024, 0.88 + 0.09 * Math.sin(phase + t * 0.64));
  glint(ctx, b, 0.016, 0.78 + 0.08 * Math.sin(phase + t * 0.58));
}

function stitch(
  edges: ShelfEdge[],
  field: (x: number, y: number) => number[],
  rng: () => number,
  groupSize: number,
) {
  const candidates: {
      a: ShelfEdge;
      b: ShelfEdge;
      mid: Position;
      span: number;
      score: number;
      gap: boolean;
    }[] = [],
    lines: Thread[] = [],
    used: Position[] = [];
  for (const [i, a] of edges.entries())
    for (const b of edges.slice(i + 1)) {
      const span = length(a.p, b.p);
      if (span < 0.52 || span > 3.25) continue;
      const dx = (b.p.x - a.p.x) / span,
        dy = (b.p.y - a.p.y) / span;
      const leaving = dx * a.normal.x + dy * a.normal.y,
        arriving = -dx * b.normal.x - dy * b.normal.y;
      const gap = leaving > 0.18 && arriving > 0.12;
      const face = a.loop === b.loop && leaving < -0.22 && arriving < -0.17;
      if (!gap && !face) continue;
      // Plate-to-plate stitches span the exposed bed. A single intact plate can
      // instead carry a silk fan between two of its own inlaid rim corners.
      const samples = [0.14, 0.3, 0.5, 0.7, 0.86].map((t) =>
        field(mix(a.p.x, b.p.x, t), mix(a.p.y, b.p.y, t)),
      );
      if (samples.some(([bed, top]) => bed < 0.055 || (face ? top < 0.009 : top > 0.01))) continue;
      const mid = { x: (a.p.x + b.p.x) / 2, y: (a.p.y + b.p.y) / 2 };
      const score =
        (gap ? 2 : 0) +
        0.36 * Math.abs(dx) -
        0.65 * Math.abs(span - (gap ? 1.65 : 2.1)) +
        0.65 * rng();
      candidates.push({ a, b, mid, span, score, gap });
    }
  candidates.sort((a, b) => b.score - a.score);
  const budget = Math.max(1, Math.ceil(groupSize * 0.92));
  for (const { a, b, mid, span, gap } of candidates) {
    if (lines.length >= budget) break;
    if (
      used.some((p) => length(p, a.p) < 0.46 || length(p, b.p) < 0.46) ||
      lines.some((line) => length(line.mid, mid) < 0.92)
    )
      continue;
    const count = span < 0.8 ? 2 : rng() < 0.67 ? 3 : 2;
    const sign = rng() < 0.5 ? -1 : 1,
      spread = Math.min(0.25, span * 0.15),
      lift = Math.min(0.16, 0.08 * span);
    const hairs = Array.from({ length: count }, (_, i: number) => {
      const fraction = i / (count - 1);
      const slip = sign * fraction * Math.min(b.len * 0.42, 0.2);
      return {
        end: { x: b.p.x + b.dir.x * slip, y: b.p.y + b.dir.y * slip },
        bow: sign * (fraction - 0.32) * spread * (gap ? 1.65 : 1.35),
        lift: lift * (1 - fraction * 0.7),
      };
    });
    lines.push({ a: a.p, b: b.p, mid, hairs, phase: rng() * tau });
    used.push(a.p, b.p);
  }
  return lines;
}

function buildGroup(group: PaintCell[], paper: HTMLCanvasElement) {
  const { bounds, field, first } = makeField(group),
    [lower, upper] = contours(bounds, field);
  const rng = splitmix(Math.floor(random(first, 94) * 4294967295));
  const canvas = document.createElement('canvas'),
    density = 144;
  canvas.width = Math.ceil((bounds.right - bounds.left) * density);
  canvas.height = Math.ceil((bounds.bottom - bounds.top) * density);
  const ctx = terrainContext(canvas);
  ctx.setTransform(density, 0, 0, density, -bounds.left * density, -bounds.top * density);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const pattern = ctx.createPattern(paper, 'repeat');
  if (!pattern) throw new Error('Missing shelf texture.');
  pattern.setTransform(
    new DOMMatrix().translate(bounds.left - 1.8, bounds.top - 1.2).scale(0.012, 0.012 * scenePitch),
  );
  const floor = new Path2D();
  for (const loop of lower) floor.addPath(path(loop));
  // A few broken mineral washes at the outer contact seat the dark underplane
  // against the existing grass. The top edge itself stays crisp.
  const wash = ctx.createLinearGradient(bounds.left, bounds.top, bounds.right, bounds.bottom);
  wash.addColorStop(0, '#625c6b');
  wash.addColorStop(0.47, '#554f60');
  wash.addColorStop(1, '#605966');
  paintStone(ctx, floor, wash, pattern, 0.7, bounds);
  // The floor blends into the painted soil through its actual perimeter.
  // Its cuts keep the sharper shadows and rims applied above the mask.
  const dissolve = document.createElement('canvas'),
    coarse = 12;
  dissolve.width = Math.ceil((bounds.right - bounds.left) * coarse);
  dissolve.height = Math.ceil((bounds.bottom - bounds.top) * coarse);
  const brush = terrainContext(dissolve),
    margin = brush.createImageData(dissolve.width, dissolve.height);
  for (let j = 0; j < dissolve.height; j++)
    for (let i = 0; i < dissolve.width; i++) {
      const x = bounds.left + (i + 0.5) / coarse,
        y = bounds.top + (j + 0.5) / coarse;
      const fade = clamp(field(x, y)[0] / 0.27, 0, 1);
      margin.data[(j * dissolve.width + i) * 4 + 3] = 255 * fade * fade * (3 - 2 * fade);
    }
  brush.putImageData(margin, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(
    dissolve,
    bounds.left,
    bounds.top,
    dissolve.width / coarse,
    dissolve.height / coarse,
  );
  ctx.restore();
  const edges = shelfRings(upper).flatMap((rings, i) => shelf(ctx, rings, i, pattern, rng, bounds));
  const lines = stitch(edges, field, rng, group.length);
  return { canvas, bounds, lines };
}

export async function makePlates(world: Pick<TerrainSurvey, 'cells' | 'encounterGeometry'>) {
  const cells = world.cells.filter((c) => c.terrain === 'slateShelf');
  const paper = await pigment(),
    plates = components(cells).map((group) => buildGroup(group, paper));
  if (world.encounterGeometry)
    world.encounterGeometry.plateStrands = plates.flatMap((p) => p.lines);
  return {
    props: [],
    drawGround(ctx: CanvasRenderingContext2D, _scale: number) {
      for (const p of plates)
        ctx.drawImage(
          p.canvas,
          p.bounds.left,
          p.bounds.top,
          p.canvas.width / 144,
          p.canvas.height / 144,
        );
    },
    motion(ctx: CanvasRenderingContext2D, seconds: number) {
      ctx.save();
      ctx.lineCap = 'round';
      for (const p of plates) for (const line of p.lines) strands(ctx, line, seconds);
      ctx.restore();
    },
  };
}
