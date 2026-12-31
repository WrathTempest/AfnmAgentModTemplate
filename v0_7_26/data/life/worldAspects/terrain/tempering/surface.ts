import type { WorldView } from '../../../../../types/worldAspectRendering';
import type { TerrainSurvey } from '../../../../../screens/worldShaping/terrain/province';
import type { Point, Site } from '../../../../../screens/worldShaping/terrain/drawing';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
import coldURL from '../../../../../assets/worldShaping/terrain/tempering/materials/cold-iron.webp';
import plate0 from '../../../../../assets/worldShaping/terrain/tempering/materials/plate-0.webp';
import plate1 from '../../../../../assets/worldShaping/terrain/tempering/materials/plate-1.webp';
import plate2 from '../../../../../assets/worldShaping/terrain/tempering/materials/plate-2.webp';
import plate3 from '../../../../../assets/worldShaping/terrain/tempering/materials/plate-3.webp';
import ridge0 from '../../../../../assets/worldShaping/terrain/tempering/materials/join-0.webp';
import ridge1 from '../../../../../assets/worldShaping/terrain/tempering/materials/join-1.webp';
import ridge2 from '../../../../../assets/worldShaping/terrain/tempering/materials/join-2.webp';
import ridge3 from '../../../../../assets/worldShaping/terrain/tempering/materials/join-3.webp';
import ridge4 from '../../../../../assets/worldShaping/terrain/tempering/materials/join-4.webp';
import light2 from '../../../../../assets/worldShaping/terrain/tempering/materials/heat-2.webp';
import light3 from '../../../../../assets/worldShaping/terrain/tempering/materials/heat-3.webp';
import light4 from '../../../../../assets/worldShaping/terrain/tempering/materials/heat-4.webp';
import { fromPlane, offsets, random } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';

export interface ForgeCell extends Site {
  poi: null;
  biome: string;
  prominence: number;
  near: (ForgeCell | undefined)[];
  forgeHeight?: number;
  forgeRange?: number;
  forgeLinks?: number[];
}
const lerp = (a, b, t: number) => a + (b - a) * t;

const clamp = (v: number) => Math.max(0, Math.min(1, v));

function footprint(cells: ForgeCell[]) {
  const path = new Path2D();
  for (const c of cells) {
    offsets.forEach(([dx, dz], i) =>
      i
        ? path.lineTo(c.xy[0] + dx, c.xy[1] + dz * scenePitch)
        : path.moveTo(c.xy[0] + dx, c.xy[1] + dz * scenePitch),
    );
    path.closePath();
  }
  return path;
}

async function load(src: string) {
  const im = await atlasImage(src);
  return im;
}

function material(brush: CanvasRenderingContext2D, image: HTMLCanvasElement | HTMLImageElement) {
  const paint = brush.createPattern(image, 'repeat');
  if (!paint) throw new Error('Missing forge texture.');
  paint.setTransform(new DOMMatrix().scale(0.0045, 0.0038));
  return paint;
}

function groups(cells: ForgeCell[]) {
  const remaining = new Set(cells),
    result: ForgeCell[][] = [];
  for (const c of cells) {
    if (!remaining.delete(c)) continue;
    const group = [c];
    for (const n of group)
      for (const next of n.near) if (next && remaining.delete(next)) group.push(next);
    result.push(group);
  }
  return result;
}

function fieldBounds(cells: ForgeCell[]) {
  const xs = cells.map((c) => c.xy[0]),
    ys = cells.map((c) => c.xy[1]);
  const x = Math.min(...xs) - 1.05,
    y = Math.min(...ys) - 0.64;
  return { x, y, w: Math.max(...xs) + 1.05 - x, h: Math.max(...ys) + 0.64 - y };
}

function visible(b, ctx: CanvasRenderingContext2D) {
  const m = ctx.getTransform();
  return (
    (b.x + b.w) * m.a + m.e >= 0 &&
    b.x * m.a + m.e <= ctx.canvas.width &&
    (b.y + b.h) * m.d + m.f >= 0 &&
    b.y * m.d + m.f <= ctx.canvas.height
  );
}

function longestThread(cells: ForgeCell[]) {
  const members = new Set(cells);
  function walk(start) {
    const q = [start],
      parent = new Map([[start, null]]);
    for (const c of q)
      for (const side of c.forgeLinks ?? []) {
        const n = c.near[side];
        if (!members.has(n) || parent.has(n)) continue;
        parent.set(n, c);
        q.push(n);
      }
    const chain: ForgeCell[] = [];
    for (let c = q.at(-1); c; c = parent.get(c)) chain.push(c);
    return chain;
  }
  const source = walk(cells[0])[0],
    thread = walk(source);
  if (thread[0].xy[0] > thread[thread.length - 1].xy[0]) thread.reverse();
  return thread;
}

function curve(points) {
  const samples: { x: number; z: number; d: number }[] = [];
  function add(x: number, z: number) {
    const last = samples.at(-1);
    samples.push({ x, z, d: last ? last.d + Math.hypot(x - last.x, z - last.z) : 0 });
  }
  add(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    const a = points[Math.max(0, i - 2)],
      b = points[i - 1],
      c = points[i],
      d = points[Math.min(points.length - 1, i + 1)];
    for (let j = 1; j <= 28; j++) {
      const t = j / 28,
        t2 = t * t,
        t3 = t2 * t;
      const v = (axis) =>
        0.5 *
        (2 * b[axis] +
          (-a[axis] + c[axis]) * t +
          (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t2 +
          (-a[axis] + 3 * b[axis] - 3 * c[axis] + d[axis]) * t3);
      add(v(0), v(1));
    }
  }
  const length = samples[samples.length - 1].d;
  return {
    length,
    at(u: number, side = 0) {
      const dist = length * clamp(u);
      let lo = 0,
        hi = samples.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (samples[mid].d < dist) lo = mid;
        else hi = mid;
      }
      const a = samples[lo],
        b = samples[hi],
        dl = Math.max(0.0001, b.d - a.d),
        t = (dist - a.d) / dl;
      return [
        lerp(a.x, b.x, t) - ((b.z - a.z) / dl) * side,
        (lerp(a.z, b.z, t) + ((b.x - a.x) / dl) * side) * scenePitch,
      ];
    },
  };
}

// A flake is one piece of the original painting. All its pigment, its ink
// and its highlight travel together through a single plane transformation.
function plateAt(
  x: number,
  y: number,
  angle: number,
  span: number,
  image: HTMLCanvasElement | HTMLImageElement,
  alpha = 1,
  flip = false,
) {
  return { x, y, nx: Math.cos(angle), nz: Math.sin(angle), span, image, alpha, flip };
}

const smallerPaint = new WeakMap();

function atPaintScale(image: HTMLCanvasElement | HTMLImageElement, pixels: number) {
  // Match the shared atlas sampler, including for plates baked to a canvas.
  while (image.width > Math.max(8, pixels * 1.65)) {
    if (!smallerPaint.has(image)) {
      const half = document.createElement('canvas');
      half.width = Math.ceil(image.width / 2);
      half.height = Math.max(1, Math.ceil(image.height / 2));
      const ctx = terrainContext(half);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, 0, 0, half.width, half.height);
      smallerPaint.set(image, half);
    }
    image = smallerPaint.get(image);
  }
  return image;
}

function drawPlate(
  ctx: CanvasRenderingContext2D,
  plate: ReturnType<typeof plateAt>,
  image = plate.image,
) {
  const { x, y, nx, nz, span, alpha, flip } = plate,
    h = (span * image.height) / image.width;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.transform(nx, nz * scenePitch, -nz, nx * scenePitch, x, y);
  if (flip) ctx.scale(-1, 1);
  const matrix = ctx.getTransform();
  ctx.drawImage(
    atPaintScale(image, span * Math.hypot(matrix.a, matrix.b)),
    -span * 0.5,
    -h * 0.5,
    span,
    h,
  );
  ctx.restore();
}

function across(road, t: number, offset = 0) {
  const p = road.at(t, offset),
    a = road.at(t - 0.05),
    b = road.at(t + 0.05);
  return [...p, Math.atan2((b[1] - a[1]) / scenePitch, b[0] - a[0])];
}

// The annealed oxide cools back to the normal substrate before the outer
// banks of the bed. Build that material mask only once per connected bed.
function coolingMask(cells: ForgeCell[]) {
  const member = new Set(cells),
    bounds = fieldBounds(cells),
    density = 88;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(bounds.w * density);
  canvas.height = Math.ceil(bounds.h * density);
  const brush = terrainContext(canvas),
    pixels = brush.createImageData(canvas.width, canvas.height),
    banks: number[][] = [];
  for (const c of cells)
    for (let i = 0; i < 6; i++) {
      const neighbor = c.near[i];
      if (neighbor && member.has(neighbor)) continue;
      const [ax, az] = offsets[i],
        [bx, bz] = offsets[(i + 1) % 6],
        dx = bx - ax,
        dz = bz - az;
      banks.push([c.xy[0] + ax, c.xy[1] / scenePitch + az, dx, dz, dx * dx + dz * dz]);
    }
  for (let py = 0; py < canvas.height; py++)
    for (let px = 0; px < canvas.width; px++) {
      const x = bounds.x + (px + 0.5) / density,
        z = (bounds.y + (py + 0.5) / density) / scenePitch;
      let min = 1;
      for (const [ax, az, dx, dz, l2] of banks) {
        const rx = x - ax,
          rz = z - az,
          t = clamp((rx * dx + rz * dz) / l2),
          ex = rx - dx * t,
          ez = rz - dz * t;
        min = Math.min(min, ex * ex + ez * ez);
      }
      const fade = clamp((Math.sqrt(min) - 0.035) / 0.41);
      pixels.data[(py * canvas.width + px) * 4 + 3] = 255 * fade * fade * (3 - 2 * fade);
    }
  brush.putImageData(pixels, 0, 0);
  brush.globalCompositeOperation = 'destination-in';
  brush.setTransform(density, 0, 0, density, -density * bounds.x, -density * bounds.y);
  brush.fill(footprint(cells));
  return { canvas, ...bounds, w: canvas.width / density, h: canvas.height / density };
}

function coolAtEdge(
  plate: ReturnType<typeof plateAt>,
  image: HTMLCanvasElement | HTMLImageElement,
  mask,
) {
  const { nx, nz, flip, span, x, y } = plate,
    scale = span / image.width,
    dir = flip ? -1 : 1;
  const a = nx * scale * dir,
    b = nz * scale * dir * scenePitch,
    c = -nz * scale,
    d = nx * scale * scenePitch;
  const inv = new DOMMatrix([
    a,
    b,
    c,
    d,
    x - (a * image.width + c * image.height) * 0.5,
    y - (b * image.width + d * image.height) * 0.5,
  ]).inverse();
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const brush = terrainContext(canvas);
  brush.drawImage(image, 0, 0);
  brush.globalCompositeOperation = 'destination-in';
  brush.setTransform(inv);
  brush.drawImage(mask.canvas, mask.x, mask.y, mask.w, mask.h);
  return canvas;
}

function makeBed(cells: ForgeCell[], plates, joins, lights) {
  const thread = longestThread(cells),
    first = thread[0],
    seed = random(first, 271),
    phase = seed * Math.PI * 2;
  const raw = thread.map((c) => [c.xy[0], c.xy[1] / scenePitch]);
  if (raw.length === 1) raw.push([raw[0][0] + 0.45, raw[0][1] + 0.08]);
  const points = raw.map((p, i) =>
    i === 0 || i === raw.length - 1
      ? p
      : p.map((v: number, j) => 0.53 * v + 0.235 * (raw[i - 1][j] + raw[i + 1][j])),
  );
  const road = curve(points),
    mask = footprint(cells),
    art: ReturnType<typeof plateAt>[] = [],
    glints: { plate: ReturnType<typeof plateAt>; light: HTMLCanvasElement | HTMLImageElement }[] =
      [],
    sheets: ReturnType<typeof plateAt>[] = [];
  const count = Math.max(2, Math.ceil(road.length / 1.84));
  for (let i = 0; i < count; i++) {
    const cell = thread[Math.round((i * (thread.length - 1)) / (count - 1))];
    const t = (i + 0.5) / count,
      side = 0.12 * Math.sin(t * 5 + phase);
    const [x, y, angle] = across(road, t, side);
    const span = Math.min(3.9, (road.length / count) * (1.28 + 0.45 * random(cell, 31)));
    const plateId = (i + Math.floor(seed * 8)) % plates.length,
      mirrored = random(cell, 91) > 0.52;
    sheets.push(plateAt(x, y, angle, span * 1.19, plates[plateId], 0.73, mirrored));
    const joinId = 2 + ((i + Math.floor(seed * 17)) % 3);
    const hot = plateAt(
      x - Math.sin(angle) * 0.12,
      y + Math.cos(angle) * 0.12 * scenePitch,
      angle - 0.025,
      span,
      joins[joinId],
      1,
      mirrored,
    );
    art.push(hot);
    glints.push({ plate: hot, light: lights[joinId] });
    if (i % 3 !== 1) {
      const [ex, ey, ea] = across(road, clamp(t + 0.14 / count), -0.26);
      art.push(plateAt(ex, ey, ea + 0.085, span * 0.7, joins[i % 2], 0.64, !mirrored));
    }
  }
  for (const c of cells.filter((c) => !thread.includes(c))) {
    const linked = (c.forgeLinks ?? []).map((i) => c.near[i]).find((n) => n && thread.includes(n));
    if (!linked) continue;
    const dx = c.xy[0] - linked.xy[0],
      dz = (c.xy[1] - linked.xy[1]) / scenePitch;
    const angle = Math.atan2(dz, dx) + 0.21;
    const x = c.xy[0] - 0.2 * dx,
      y = c.xy[1] - 0.2 * dz * scenePitch;
    sheets.push(plateAt(x, y, angle, 2.07, plates[3], 0.73, true));
    const hot = plateAt(x, y, angle + 0.07, 1.65, joins[3], 0.9, true);
    art.push(hot);
    glints.push({ plate: hot, light: lights[3] });
  }
  const cooling = coolingMask(cells);
  for (const p of [...sheets, ...art]) p.image = coolAtEdge(p, p.image, cooling);
  for (const g of glints) g.light = coolAtEdge(g.plate, g.light, cooling);
  return { ...fieldBounds(cells), mask, sheets, art, glints, phase };
}

function quietFolds(cells: ForgeCell[], joins) {
  const marks: ReturnType<typeof plateAt>[] = [],
    chosen: ForgeCell[] = [];
  const options = cells.filter(
    (c) =>
      c.terrain === 'plain' &&
      c.near.filter((n) => n?.biome === 'tempering').length >= 4 &&
      c.near.every((n) => n?.terrain !== 'temperingSeam'),
  );
  options.sort((a, b) => random(a, 340) - random(b, 340));
  for (const c of options) {
    if (chosen.some((k) => Math.hypot(k.xy[0] - c.xy[0], (k.xy[1] - c.xy[1]) / scenePitch) < 3.3))
      continue;
    chosen.push(c);
    const [x, y] = c.xy,
      span = 1.75 + 1.55 * random(c, 71),
      angle = (random(c, 62) - 0.4) * 0.44;
    const id = Number(random(c, 33) > 0.55);
    marks.push(
      plateAt(x + 0.11, y - 0.07, angle, span, joins[id], 0.4 + 0.24 * random(c, 312), id === 1),
    );
    if (random(c, 18) > 0.65)
      marks.push(
        plateAt(x + span * 0.22, y + 0.13, angle - 0.05, span * 0.49, joins[1 - id], 0.35),
      );
  }
  return marks;
}

// Register points on the luminous painting after the bank mask is applied.
// The stage uses two points on one continuous, visible stretch of the seam.
function forgePulses(world, beds) {
  const byTile = new Map(),
    canvas = document.createElement('canvas'),
    width = 72;
  const brush = terrainContext(canvas, { willReadFrequently: true });
  for (const bed of beds)
    for (const { plate, light } of bed.glints) {
      const h = (plate.span * light.height) / light.width;
      canvas.width = width;
      canvas.height = Math.max(4, Math.round((width * light.height) / light.width));
      brush.drawImage(light, 0, 0, width, canvas.height);
      const rgba = brush.getImageData(0, 0, width, canvas.height).data,
        samples: (Point | null)[] = [];
      for (let col = 0; col < width; col++) {
        let strength = 18,
          row = -1;
        for (let y = 0; y < canvas.height; y++) {
          const alpha = rgba[(y * width + col) * 4 + 3];
          if (alpha > strength) {
            strength = alpha;
            row = y;
          }
        }
        if (row < 0) {
          samples.push(null);
          continue;
        }
        const x = ((col + 0.5) / width - 0.5) * plate.span * (plate.flip ? -1 : 1),
          z = ((row + 0.5) / canvas.height - 0.5) * h;
        samples.push([
          plate.x + plate.nx * x - plate.nz * z,
          plate.y + (plate.nz * x + plate.nx * z) * scenePitch,
        ]);
      }
      const gap = Math.max(2, Math.round((0.16 * width) / plate.span));
      for (let i = 0; i < samples.length - gap; i++) {
        const a = samples[i],
          b = samples[i + gap];
        if (!a || !b || !samples[i + Math.floor(gap / 2)]) continue;
        const key = fromPlane(a[0], a[1] / scenePitch),
          cell = world.byKey.get(key);
        if (cell?.terrain !== 'temperingSeam' || fromPlane(b[0], b[1] / scenePitch) !== key)
          continue;
        const d = Math.hypot(a[0] - cell.xy[0], (a[1] - cell.xy[1]) / scenePitch);
        if (!byTile.has(key) || d < byTile.get(key).d) byTile.set(key, { a, b, d });
      }
    }
  return byTile;
}

export async function makeForgeSurface(world: TerrainSurvey) {
  const images = await Promise.all(
    [
      coldURL,
      plate0,
      plate1,
      plate2,
      plate3,
      ridge0,
      ridge1,
      ridge2,
      ridge3,
      ridge4,
      light2,
      light3,
      light4,
    ].map(load),
  );
  const brush = terrainContext(document.createElement('canvas')),
    base = material(brush, images[0]);
  const plates = images.slice(1, 5),
    joins = images.slice(5, 10),
    lights = [null, null, ...images.slice(10)];
  const cells = world.cells.filter((c) => c.biome === 'tempering'),
    path = footprint(cells),
    area = fieldBounds(cells);
  const beds = groups(cells.filter((c) => c.terrain === 'temperingSeam')).map((c) =>
    makeBed(c, plates, joins, lights),
  );
  if (world.encounterGeometry) world.encounterGeometry.forgePulses = forgePulses(world, beds);
  const quiet = quietFolds(cells, joins);
  return {
    drawGround(ctx: CanvasRenderingContext2D) {
      if (!visible(area, ctx)) return;
      ctx.save();
      ctx.fillStyle = base;
      ctx.fillRect(area.x - 3, area.y - 3, area.w + 6, area.h + 6);
      ctx.clip(path);
      for (const line of quiet) drawPlate(ctx, line);
      for (const b of beds)
        if (visible(b, ctx)) {
          ctx.save();
          ctx.clip(b.mask);
          for (const plate of b.sheets) drawPlate(ctx, plate);
          for (const r of b.art) drawPlate(ctx, r);
          ctx.restore();
        }
      ctx.restore();
    },
    drawMotion(ctx: CanvasRenderingContext2D, nav: WorldView, sec: number) {
      if (!visible(area, ctx)) return;
      for (const b of beds)
        if (visible(b, ctx)) {
          ctx.save();
          ctx.clip(b.mask);
          ctx.globalAlpha = 0.16 + 0.6 * (0.5 - 0.5 * Math.cos(sec * 0.29 + b.phase));
          for (const { plate, light } of b.glints) drawPlate(ctx, plate, light);
          ctx.restore();
        }
    },
  };
}
