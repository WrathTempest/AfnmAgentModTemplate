import type { WorldView } from '../../../../../types/worldAspectRendering';
import type { TerrainSurvey } from '../../../../../screens/worldShaping/terrain/province';
import type { findWells } from './placement';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import eddyPaint from '../../../../../assets/worldShaping/terrain/spectralAir/wind-art/well-eddies.webp';
import { fromPlane, offsets } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';
import paintedMist from '../../../../../assets/worldShaping/terrain/spectralAir/wind-art/passing-mist.webp';

export interface WindSurvey extends TerrainSurvey {
  windLayer: HTMLCanvasElement & { mistImages?: HTMLCanvasElement[][] };
  windRoutes: WindRoute[];
  windWells: ReturnType<typeof findWells>;
}
export interface WindRoute {
  lo: number;
  hi: number;
  height(x: number): number;
  seed: number;
  strength: number;
  depth: number;
  speed: number;
  length: number;
  anchor: number;
}
const clamp = (v: number, lo, hi) => Math.min(hi, Math.max(lo, v));

const smooth = (v: number) => {
  const t = clamp(v, 0, 1);
  return t * t * (3 - 2 * t);
};

const modulo = (v: number, span: number) => ((v % span) + span) % span;

const stable = (seed: number) => {
  const v = Math.sin(seed * 64.371 + 32.193) * 27543.213;
  return v - Math.floor(v);
};

export function makeRoutes(world: Pick<WindSurvey, 'windWells'>) {
  if (!world.windWells.length) return [];
  const closest = (x: number, y: number) =>
    world.windWells.reduce((a, b) =>
      Math.hypot(a.center[0] - x, a.center[1] - y) < Math.hypot(b.center[0] - x, b.center[1] - y)
        ? a
        : b,
    );
  // The wind turns at the stone pockets. Distances are measured from the
  // centres of the occupied formations, including their irregular footprints.
  const northwest = closest(28, -32),
    north = closest(35, -28),
    west = closest(32.5, -21);
  const main = closest(39, -19),
    east = closest(44, -13),
    southwest = closest(36, -10),
    south = closest(45, -7);
  const point = (well, dx: number, dy: number) => [well.center[0] + dx, well.center[1] + dy];
  const routes: WindRoute[] = [];
  function stream(
    seed: number,
    strength: number,
    depth: number,
    speed: number,
    length: number,
    anchor,
    points,
  ) {
    if (points.some((p, i) => i && p[0] <= points[i - 1][0])) return;
    const slopes = points.map((p, i) => {
      const a = points[Math.max(0, i - 1)],
        b = points[Math.min(points.length - 1, i + 1)];
      return (b[1] - a[1]) / (b[0] - a[0]);
    });
    const height = (x: number) => {
      let i = 0;
      while (i < points.length - 2 && x > points[i + 1][0]) i++;
      const a = points[i],
        b = points[i + 1],
        span = b[0] - a[0],
        t = clamp((x - a[0]) / span, 0, 1);
      return (
        (1 - t) * (1 - t) * ((1 + 2 * t) * a[1] + span * t * slopes[i]) +
        t * t * ((3 - 2 * t) * b[1] + span * (t - 1) * slopes[i + 1])
      );
    };
    routes.push({
      lo: points[0][0],
      hi: points.at(-1)[0],
      height,
      seed,
      strength,
      depth,
      speed,
      length,
      anchor,
    });
  }
  stream(47, 0.84, 1.9, -0.107, 9.6, northwest.center[0] + 2.5, [
    point(northwest, -1.2, -3.8),
    point(northwest, -0.24, -1.25),
    point(northwest, 1.33, 0.13),
    point(northwest, 3.42, 0.36),
    point(north, -1.72, -1.63),
    point(north, -0.66, -0.21),
    point(north, 1.0, 0.46),
  ]);
  stream(14, 0.46, 1.03, 0.09, 5.3, north.center[0] + 2.0, [
    point(north, -0.37, 0.18),
    point(north, 1.52, 0.72),
    point(north, 3.08, 0.15),
    point(north, 5.9, -2.28),
  ]);

  // The long central sheet clears a low spur, curls along the western lip
  // and runs down into the open throat. The eastern discharge climbs toward
  // another pocket on a much steeper bearing.
  stream(186, 0.93, 2.62, 0.133, 11.4, west.center[0] + 4.32, [
    point(west, -3.8, -1.06),
    point(west, -1.64, -0.69),
    point(west, 0.51, -0.6),
    point(west, 2.7, -1.14),
    point(main, -1.16, -1.98),
    point(main, 0.68, -2.0),
    point(main, 2.83, -3.22),
    point(main, 4.73, -4.79),
  ]);
  stream(67, 0.79, 1.96, -0.097, 8.9, main.center[0] - 2.93, [
    point(main, -9.05, 2.16),
    point(main, -7.41, 0.86),
    point(main, -5.47, 0.79),
    point(main, -3.56, 1.66),
    point(main, -1.78, 1.35),
    point(main, -0.47, 0.2),
    point(main, 0.54, 0.04),
  ]);
  stream(8, 0.65, 1.75, 0.094, 7.6, east.center[0] - 0.61, [
    point(east, -4.6, -4.41),
    point(east, -2.31, -4.16),
    point(east, -1.04, -3.17),
    point(east, -0.49, -1.47),
    point(east, 0.85, -0.16),
    point(east, 2.78, 0.54),
    point(east, 4.64, 0.16),
  ]);
  stream(83, 0.74, 2.23, -0.105, 10.8, southwest.center[0] + 2.9, [
    point(southwest, -3.65, -4.2),
    point(southwest, -2.32, -2.57),
    point(southwest, -1.08, -0.38),
    point(southwest, 0.38, 0.52),
    point(southwest, 3.45, 0.43),
    point(south, -1.78, 0.26),
    point(south, 0.42, 0.23),
  ]);
  stream(38, 0.43, 1.22, 0.082, 4.9, south.center[0] + 0.73, [
    point(south, -2.97, 2.07),
    point(south, -1.68, 0.69),
    point(south, -0.17, 0.01),
    point(south, 1.6, -0.25),
    point(south, 3.95, 0.6),
  ]);
  return routes;
}

// Feather the actual province limit. A clipped wind tip otherwise leaves a
// ruler-straight white cut where its painted bank crosses the last tile.
function boundarySampler(world: WindSurvey) {
  const edges: { x: number; y: number; dx: number; dy: number; len: number }[] = [];
  for (const c of world.cells) {
    for (let i = 0; i < 6; i++)
      if (c.near[i]?.biome !== 'spectralAir') {
        const a = offsets[i],
          b = offsets[(i + 1) % 6];
        const x = c.xy[0] + a[0],
          y = c.xy[1] + a[1] * scenePitch;
        const dx = b[0] - a[0],
          dy = (b[1] - a[1]) * scenePitch;
        edges.push({ x, y, dx, dy, len: dx * dx + dy * dy });
      }
  }
  const cells = new Set(world.cells.map((c) => c.key));
  return (x: number, y: number) => {
    if (!cells.has(fromPlane(x, y / scenePitch))) return 0;
    let distance = 4;
    for (const e of edges) {
      if (Math.abs(e.x - x) > 3.5 || Math.abs(e.y - y) > 3.5) continue;
      const px = x - e.x,
        py = y - e.y,
        t = clamp((px * e.dx + py * e.dy) / e.len, 0, 1);
      distance = Math.min(distance, (px - t * e.dx) ** 2 + (py - t * e.dy) ** 2);
    }
    return smooth((Math.sqrt(distance) - 0.23) / 1.6);
  };
}

function makeBanks(route) {
  const { lo, hi, anchor, seed } = route;
  const width = hi - lo;
  const count = Math.max(1, Math.round(width / route.length));
  const spacing = width / count;
  return Array.from({ length: count }, (_, i: number) => {
    const salt = seed + i * 73.4;
    return {
      image: Math.floor(stable(salt + 2) * 8),
      len: Math.min(width * 0.97, route.length * (0.97 + 0.21 * stable(salt + 3))),
      depth: route.depth * (0.91 + 0.2 * stable(salt + 5)),
      opacity: route.strength * (0.84 + 0.16 * stable(salt + 4)),
      phase: anchor - lo + i * spacing,
      salt,
    };
  });
}

function eddyAt(well, i: number) {
  const [cx, cy] = well.center;
  const positions = well.cells.map((c) => c.xy);
  // Fit the ellipse to the local hollow. A long formation can hold a
  // broad winding tail even where its opening narrows sideways.
  const spreadX = Math.max(...positions.map((p) => Math.abs(p[0] - cx))) + 0.64;
  const spreadY = Math.max(...positions.map((p) => Math.abs(p[1] - cy))) + 0.41;
  const cross = positions.reduce((v, p) => v + (p[0] - cx) * (p[1] - cy), 0);
  const moment = positions.reduce((v, p) => v + (p[0] - cx) ** 2, 0);
  return {
    x: cx,
    y: cy - 0.045,
    rx: spreadX * 0.86,
    ry: Math.min(spreadY * 0.84, well.radius * 0.72),
    tilt: clamp(cross / (moment || 1), -0.36, 0.36),
    angle: stable(cx + cy) * 5.9,
    speed: (i % 3 === 2 ? -0.052 : 0.041) * (0.88 + 0.3 * stable(cy)),
    index: i % 4,
    opacity: well.radius > 1.95 ? 0.79 : well.radius > 1.37 ? 0.6 : 0.43,
  };
}

// Each interval ends on a physical pixel column. The texture and the
// tangent meet there without a clipped triangle edge or a light hairline.
function paintBank(
  ctx: CanvasRenderingContext2D,
  base,
  images,
  route,
  bank,
  station,
  time: number,
  left: number,
  right: number,
) {
  const { len, depth, image, salt } = bank;
  const start = station - len / 2;
  const begin = Math.max(start, left, route.lo);
  const end = Math.min(start + len, right, route.hi);
  if (begin >= end) return;
  let first = Math.round(begin * base.a + base.e);
  const last = Math.round(end * base.a + base.e);
  if (first >= last) return;
  const step = Math.max(22, Math.round(Math.min(0.43 * base.a, Math.sqrt(base.a) * 3.1)));
  const wave = time * 0.071 + stable(salt + 3) * 6.28;
  const lift = (x: number) =>
    route.height(x) -
    0.08 +
    0.105 * Math.sin((x - station) * 0.97 + wave) +
    0.038 * Math.sin(x * 1.81 - wave * 0.8);
  let x = (first - base.e) / base.a;
  let y = lift(x);
  const levels = images[image];
  const targetWidth = Math.abs(base.a * len);
  const targetHeight = Math.abs(base.d * depth);
  const source =
    levels.findLast((level) => level.width >= targetWidth && level.height >= targetHeight) ??
    levels[0];
  while (first < last) {
    const next = Math.min(last, first + step);
    const nextX = (next - base.e) / base.a;
    const nextY = lift(nextX);
    const src0 = clamp((x - start) / len, 0, 1) * source.width;
    const src1 = clamp((nextX - start) / len, 0, 1) * source.width;
    if (src1 > src0) {
      ctx.setTransform(
        base.a,
        ((nextY - y) * base.d) / (nextX - x),
        0,
        base.d,
        first,
        base.f + (y - depth * 0.5) * base.d,
      );
      ctx.drawImage(source, src0, 0, src1 - src0, source.height, 0, 0, nextX - x, depth);
    }
    first = next;
    x = nextX;
    y = nextY;
  }
}

export async function makeWinds(world: WindSurvey) {
  const atlas = new Image();
  atlas.src = paintedMist;
  const curls = new Image();
  curls.src = eddyPaint;
  await Promise.all([atlas.decode(), curls.decode()]);
  const eddies = world.windWells.map(eddyAt);
  const boundary = boundarySampler(world);
  const height = atlas.height / 8;
  // Independent crops prevent the browser's source rectangle filtering
  // from picking up another veil when the camera is near the atlas view.
  const images = (world.windLayer.mistImages ??= Array.from({ length: 8 }, (_, i: number) => {
    const surface = document.createElement('canvas');
    surface.width = atlas.width;
    surface.height = height;
    terrainContext(surface).drawImage(
      atlas,
      0,
      i * height,
      atlas.width,
      height,
      0,
      0,
      atlas.width,
      height,
    );
    const levels = [surface];
    while (levels[levels.length - 1].width > 48) {
      const previous = levels[levels.length - 1];
      const half = document.createElement('canvas');
      half.width = Math.round(previous.width / 2);
      half.height = Math.round(previous.height / 2);
      const ctx = terrainContext(half);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(previous, 0, 0, half.width, half.height);
      levels.push(half);
    }
    return levels;
  }));
  const routes = (world.windRoutes ?? makeRoutes(world)).map((route) => {
    const heights = Array.from({ length: 36 }, (_, i: number) =>
      route.height(route.lo + ((route.hi - route.lo) * i) / 35),
    );
    const samples = Math.ceil((route.hi - route.lo) * 7);
    const fade = Array.from({ length: samples + 1 }, (_, i: number) => {
      const x = route.lo + ((route.hi - route.lo) * i) / samples;
      return boundary(x, route.height(x));
    });
    const edge = (x: number) => {
      const k = clamp(((x - route.lo) * samples) / (route.hi - route.lo), 0, samples - 0.0001),
        i = Math.floor(k);
      return fade[i] + (fade[i + 1] - fade[i]) * (k - i);
    };
    // Composite a continuous fade after bending the brush. Using a flat
    // opacity on each strip would leave vertical steps across a dark hollow.
    const mask = document.createElement('canvas');
    mask.width = Math.ceil((route.hi - route.lo) * 96);
    mask.height = 1;
    const maskCtx = terrainContext(mask),
      pixels = maskCtx.createImageData(mask.width, 1);
    const margin = Math.min(1.64, (route.hi - route.lo) * 0.21);
    for (let i = 0; i < mask.width; i++) {
      const x = route.lo + ((route.hi - route.lo) * (i + 0.5)) / mask.width;
      pixels.data[i * 4 + 3] =
        255 * edge(x) * smooth((x - route.lo) / margin) * smooth((route.hi - x) / margin);
    }
    maskCtx.putImageData(pixels, 0, 0);
    return {
      ...route,
      mask,
      top: Math.min(...heights) - 2.1,
      bottom: Math.max(...heights) + 2.1,
      banks: makeBanks(route),
    };
  });
  const layer = world.windLayer,
    wash = terrainContext(layer);
  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  function draw(ctx: CanvasRenderingContext2D, nav: WorldView, time: number) {
    const { x, y, w, h, scale } = nav;
    const left = x - w / (2 * scale),
      right = 2 * x - left;
    const top = y - h / (2 * scale),
      bottom = 2 * y - top;
    const base = ctx.getTransform(),
      opacity = ctx.globalAlpha;
    if (layer.width !== ctx.canvas.width) layer.width = ctx.canvas.width;
    if (layer.height !== ctx.canvas.height) layer.height = ctx.canvas.height;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    for (const e of eddies) {
      if (e.x + e.rx < left || e.x - e.rx > right || e.y + e.ry < top || e.y - e.ry > bottom)
        continue;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.transform(e.rx, e.rx * e.tilt, 0, e.ry, 0, 0);
      ctx.rotate(e.angle + time * e.speed);
      ctx.globalAlpha = opacity * e.opacity;
      ctx.drawImage(curls, 0, e.index * curls.width, curls.width, curls.width, -1, -1, 2, 2);
      ctx.restore();
    }
    for (const route of routes) {
      if (route.hi <= left || route.lo >= right || route.bottom < top || route.top > bottom)
        continue;
      const span = route.hi - route.lo;
      const x0 = Math.max(0, Math.floor(route.lo * base.a + base.e));
      const x1 = Math.min(layer.width, Math.ceil(route.hi * base.a + base.e));
      const y0 = Math.max(0, Math.floor(route.top * base.d + base.f));
      const y1 = Math.min(layer.height, Math.ceil(route.bottom * base.d + base.f));
      if (x1 <= x0 || y1 <= y0) continue;
      wash.resetTransform();
      wash.clearRect(x0, y0, x1 - x0, y1 - y0);
      const travel = time * route.speed * (0.94 + 0.12 * stable(route.seed + 5));
      for (const bank of route.banks) {
        const at = route.lo + modulo(bank.phase + travel, span);
        wash.globalAlpha = bank.opacity;
        for (const station of [at - span, at, at + span]) {
          if (
            station + bank.len * 0.5 > Math.max(left, route.lo) &&
            station - bank.len * 0.5 < Math.min(right, route.hi)
          ) {
            paintBank(wash, base, images, route, bank, station, time, left, right);
          }
        }
      }
      wash.resetTransform();
      wash.globalAlpha = 1;
      wash.globalCompositeOperation = 'destination-in';
      wash.drawImage(route.mask, route.lo * base.a + base.e, y0, span * base.a, y1 - y0);
      wash.globalCompositeOperation = 'source-over';
      ctx.resetTransform();
      ctx.globalAlpha = opacity;
      ctx.drawImage(layer, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
    }
    ctx.restore();
  }
  let still: HTMLCanvasElement | null = null,
    previous: number[] | null = null;
  return (ctx: CanvasRenderingContext2D, nav: WorldView, seconds: number) => {
    if (!reduced?.matches) {
      draw(ctx, nav, seconds);
      return;
    }
    const m = ctx.getTransform();
    const state = [
      ctx.canvas.width,
      ctx.canvas.height,
      m.a,
      m.b,
      m.c,
      m.d,
      m.e,
      m.f,
      nav.x,
      nav.y,
      nav.scale,
      nav.w,
      nav.h,
    ];
    if (!still || !previous || state.some((v, i) => previous?.[i] !== v)) {
      still ??= document.createElement('canvas');
      still.width = ctx.canvas.width;
      still.height = ctx.canvas.height;
      const fixed = terrainContext(still);
      fixed.setTransform(m);
      draw(fixed, nav, 0);
      previous = state;
    }
    ctx.save();
    ctx.resetTransform();
    ctx.drawImage(still, 0, 0);
    ctx.restore();
  };
}
