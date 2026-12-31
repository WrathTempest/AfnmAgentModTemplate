import type { Point } from '../../../../../screens/worldShaping/terrain/drawing';
import type { PaintCell } from '../../../../../screens/worldShaping/terrain/province';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { scenePitch } from '../../../../../util/worldSceneSite';
import shoot0 from '../../../../../assets/worldShaping/terrain/illusion/grove-art/shoot-0.webp';
import shoot1 from '../../../../../assets/worldShaping/terrain/illusion/grove-art/shoot-1.webp';
import shoot2 from '../../../../../assets/worldShaping/terrain/illusion/grove-art/shoot-2.webp';
import shoot3 from '../../../../../assets/worldShaping/terrain/illusion/grove-art/shoot-3.webp';
import shoot4 from '../../../../../assets/worldShaping/terrain/illusion/grove-art/shoot-4.webp';
import shoot5 from '../../../../../assets/worldShaping/terrain/illusion/grove-art/shoot-5.webp';
import shoot6 from '../../../../../assets/worldShaping/terrain/illusion/grove-art/shoot-6.webp';
import shoot7 from '../../../../../assets/worldShaping/terrain/illusion/grove-art/shoot-7.webp';
import shoot8 from '../../../../../assets/worldShaping/terrain/illusion/grove-art/shoot-8.webp';
import shoot9 from '../../../../../assets/worldShaping/terrain/illusion/grove-art/shoot-9.webp';
import shoot10 from '../../../../../assets/worldShaping/terrain/illusion/grove-art/shoot-10.webp';
import bedUrl from '../../../../../assets/worldShaping/terrain/illusion/crystal-bed.webp';
import shaleUrl from '../../../../../assets/worldShaping/terrain/illusion/flats-painted-shale.webp';

interface Crystal {
  dx: number;
  dy: number;
  x: number;
  y: number;
  kind: number;
  size: number;
  flip: boolean;
}
const paintings = [
  shoot0,
  shoot1,
  shoot2,
  shoot3,
  shoot4,
  shoot5,
  shoot6,
  shoot7,
  shoot8,
  shoot9,
  shoot10,
];

let images: HTMLImageElement[],
  soil: HTMLImageElement,
  gravel: HTMLImageElement,
  pending: Promise<void[]> | undefined;
type CrystalImage = HTMLImageElement | HTMLCanvasElement;
const levels = new WeakMap<HTMLImageElement, CrystalImage[]>();

const shadeImages = new WeakMap<HTMLImageElement, HTMLCanvasElement>();

const clumpCache = new WeakMap<PaintCell, ReturnType<typeof makeClump>[]>();

function load(url: string) {
  const image = new Image();
  image.src = url;
  return image;
}

export function crystalsReady() {
  if (pending) return pending;
  images = paintings.map(load);
  soil = load(bedUrl);
  gravel = load(shaleUrl);
  return (pending = Promise.all(
    [...images, soil, gravel].map(async (image) => {
      await image.decode();
      const chain: CrystalImage[] = [image];
      let previous: CrystalImage = image;
      while (previous.width > 42) {
        const next = document.createElement('canvas');
        next.width = Math.ceil(previous.width * 0.5);
        next.height = Math.ceil(previous.height * 0.5);
        const ink = terrainContext(next);
        ink.imageSmoothingQuality = 'high';
        ink.drawImage(previous, 0, 0, next.width, next.height);
        chain.push(next);
        previous = next;
      }
      levels.set(image, chain);
      if (image === soil || image === gravel) return;
      const shade = document.createElement('canvas');
      shade.width = 42;
      shade.height = Math.max(1, Math.round((42 * image.height) / image.width));
      const k = terrainContext(shade);
      k.drawImage(image, 0, 0, shade.width, shade.height);
      k.globalCompositeOperation = 'source-in';
      k.fillStyle = '#65566c';
      k.fillRect(0, 0, shade.width, shade.height);
      shadeImages.set(image, shade);
    }),
  ));
}

function atScale(ctx: CanvasRenderingContext2D, image: HTMLImageElement, worldWidth: number) {
  const tr = ctx.getTransform();
  const target = worldWidth * Math.hypot(tr.a, tr.b);
  return levels.get(image)?.findLast((i) => i.width >= target * 1.2) ?? image;
}

function hash(q: number, r: number, salt: number) {
  let v = Math.imul(q + 113, 73856093) ^ Math.imul(r - 47, 19349663) ^ Math.imul(salt, 83492791);
  v = Math.imul(v ^ (v >>> 16), 2246822519);
  return ((v ^ (v >>> 13)) >>> 0) / 4294967296;
}

const smooth = (x: number) => x * x * (3 - 2 * x);

const blend = (a, b, f: number) => a + (b - a) * f;

function deposit(x: number, y: number, salt: number) {
  const q = Math.floor(x),
    r = Math.floor(y);
  const u = smooth(x - q),
    v = smooth(y - r);
  return blend(
    blend(hash(q, r, salt), hash(q + 1, r, salt), u),
    blend(hash(q, r + 1, salt), hash(q + 1, r + 1, salt), u),
    v,
  );
}

function localRoots(c, xy: Point, neighbors) {
  const rnd = (s) => hash(c.q, c.r, s);
  const [x, y] = xy;
  const flatY = y / scenePitch;
  const nearby = neighbors.filter((n) => n?.terrain === 'crystal');
  // Growth is strongest in broad pockets several tiles across. Bare ground
  // left between pockets is visible even inside a fully occupied grove.
  const pocket = deposit(x * 0.33 + Math.sin(flatY * 0.37) * 0.31, flatY * 0.38, 81);
  const dense = 0.76 * pocket + 0.24 * deposit(x * 0.79, flatY * 0.71, 117);
  const density = Math.max(0, (dense - 0.2) / 0.59);
  const core = smooth(Math.min(1, Math.max(0, (dense - 0.43) / 0.29)));
  const count = Math.min(
    12,
    Math.max(
      1,
      Math.round(
        0.62 +
          density * (1.9 + 0.27 * nearby.length) +
          core * (2.9 + 0.6 * nearby.length) +
          rnd(17) * 0.9,
      ),
    ),
  );
  const roots: Crystal[] = [];
  const nurseX = (rnd(95) - 0.5) * 0.94;
  const nurseY = (rnd(96) - 0.5) * 0.76;
  const gain = 0.83 + density * 0.3 + core * 0.15;
  // Each sample is an independent floating-point point on the ground. The
  // closest-pair rejection avoids stacking bases while keeping natural gaps.
  for (let i = 0; i < count; i++) {
    let best,
      score = -Infinity;
    for (let attempt = 0; attempt < 9; attempt++) {
      const seed = 500 + i * 103 + attempt * 7;
      const dx = (rnd(seed) * 2 - 1) * 0.94;
      const dy = (rnd(seed + 1) * 2 - 1) * 0.84;
      if (Math.abs(dx) + Math.abs(dy) / Math.sqrt(3) > 0.95) continue;
      const sep = roots.reduce(
        (gap, other) => Math.min(gap, Math.hypot(dx - other.dx, dy - other.dy)),
        1,
      );
      const rank = Math.min(0.37, sep) + rnd(seed + 2) * 0.085;
      if (rank > score) {
        best = { dx, dy };
        score = rank;
      }
      if (sep > 0.33) break;
    }
    if (!best || score < 0.2) continue;
    // Slender shoots sprout beside the mature vein. A few widely separated
    // pioneers punctuate the loose fringe of each stand.
    const pull = nearby.length > 1 && rnd(72 + i) < 0.77 ? 0.24 + 0.27 * rnd(731 + i) : 0;
    const dx = blend(best.dx, nurseX, pull),
      dy = blend(best.dy, nurseY, pull);
    const edge = Math.hypot(dx * 0.95, dy);
    const sun = 0.68 + 0.38 * rnd(3380 + i);
    const tall = (i === 0 && dense > 0.48 && rnd(112) > 0.42) || rnd(2250 + i) > 0.86;
    // Families vary by patch, and the edge of a stand produces small shoots.
    const family = Math.floor(deposit((x + dx) * 0.26, (flatY + dy) * 0.3, 832) * 3);
    const groups = tall
      ? [
          [0, 1, 2, 7, 10],
          [0, 2, 7, 8, 10],
          [0, 1, 2, 8, 10],
        ]
      : [
          [0, 2, 4, 4, 5, 6, 10],
          [0, 2, 3, 4, 7, 8, 10],
          [0, 1, 4, 7, 8, 9, 10],
        ];
    const group = groups[Math.min(2, family)];
    let index = Math.floor(rnd(1211 + i) * group.length);
    for (let k = 0; k < group.length - 1; k++) {
      if (
        !roots.some(
          (other) => other.kind === group[index] && Math.hypot(dx - other.dx, dy - other.dy) < 0.72,
        )
      )
        break;
      index = (index + 1) % group.length;
    }
    const kind = group[index];
    const size =
      (tall ? 0.71 + 0.32 * rnd(427 + i) : 0.4 + 0.34 * rnd(650 + i)) *
      gain *
      sun *
      (1 - edge * 0.1) *
      (c.lowShelf ? 0.81 : 1) *
      ([3, 6, 9].includes(kind) ? 0.69 : 1);
    roots.push({
      dx,
      dy,
      x: x + dx,
      y: y + dy * scenePitch,
      kind,
      size,
      flip: rnd(2017 + i) > 0.5,
    });
  }
  const children: Crystal[] = [];
  for (let i = 0; i < roots.length; i++) {
    const root = roots[i];
    if (rnd(3800 + i) > 0.15 + density * 0.32 || root.size < 0.45) continue;
    const angle = rnd(4100 + i) * Math.PI * 2;
    const dist = 0.13 + 0.22 * rnd(4200 + i);
    const dx = root.dx + Math.cos(angle) * dist,
      dy = root.dy + Math.sin(angle) * dist;
    if (Math.abs(dx) + Math.abs(dy) / Math.sqrt(3) > 0.98 || Math.abs(dy) > 0.83) continue;
    const small = [0, 2, 3, 4, 5, 6, 8, 9, 10];
    children.push({
      dx,
      dy,
      x: x + dx,
      y: y + dy * scenePitch,
      kind: small[Math.floor(rnd(4300 + i) * small.length)],
      size: root.size * (0.43 + 0.25 * rnd(4700 + i)),
      flip: rnd(4900 + i) > 0.5,
    });
  }
  return [...roots, ...children];
}

function makeClump(root: Crystal) {
  const { x, y, kind, size, flip } = root;
  const image = images[kind];
  const ratio = image.naturalWidth ? image.naturalWidth / image.naturalHeight : 0.88;
  // Preserve the painting's aspect. 'size' measures its longer side, so short
  // fans spread across the ground while tall splits grow upward.
  const width = size * Math.min(1, ratio),
    height = width / ratio;
  const gx = Math.floor(x * 1401),
    gy = Math.floor(y * 1381);
  const shards = [0, 1, 2, 3, 5, 6, 7];
  const debris: { x: number; y: number; width: number; variant: number }[] = [];
  const count = 3 + Math.floor(hash(gx, gy, 53) * 4);
  for (let i = 0; i < count; i++) {
    const u = hash(gx, gy, 71 + i),
      v = hash(gx, gy, 94 + i);
    debris.push({
      x: (u - 0.5) * width * 0.96,
      y: (v - 0.39) * width * 0.13,
      width: width * (0.1 + 0.16 * hash(gx, gy, 133 + i)),
      variant: shards[Math.floor(hash(gx, gy, 162 + i) * shards.length)],
    });
  }
  return {
    x,
    y,
    width,
    height,
    draw(ctx: CanvasRenderingContext2D) {
      if (!image.naturalWidth) return;
      ctx.save();
      ctx.translate(x, y);
      const shade = shadeImages.get(image);
      if (shade) {
        ctx.save();
        ctx.transform(flip ? -1 : 1, 0, -0.18, 0.11, 0.014, 0.012);
        ctx.globalAlpha *= 0.2;
        ctx.drawImage(shade, -width / 2, -height * 0.95, width, height);
        ctx.restore();
      }
      if (flip) ctx.scale(-1, 1);
      ctx.drawImage(atScale(ctx, image, width), -width / 2, -height * 0.95, width, height);
      if (gravel.naturalWidth) {
        ctx.globalAlpha *= 0.94;
        for (const chip of debris) {
          ctx.drawImage(
            gravel,
            chip.variant * 64,
            0,
            64,
            64,
            chip.x - chip.width / 2,
            chip.y - chip.width * 0.47,
            chip.width,
            chip.width,
          );
        }
      }
      ctx.restore();
    },
  };
}

export function crystalClumps(
  cell: PaintCell & { farShore?: (x: number) => number },
  xy: Point,
  neighbors: (PaintCell | undefined)[] = [],
) {
  const cached = clumpCache.get(cell);
  if (cached) return cached;
  const roots = localRoots(cell, xy, neighbors);
  const farShore = cell.farShore;
  if (farShore) {
    // On the far bank the grove continues across the dry lip of the mirror tile.
    // Give its forward shoots more room while keeping each foot behind the glass.
    for (const root of roots) {
      const bank = farShore(root.x);
      const gap = bank - root.y;
      if (!Number.isFinite(gap) || gap <= 0 || gap >= 1.45) continue;
      const advance = Math.max(0, Math.min(1, 0.5 + (root.y - xy[1]) * 1.8));
      root.y += Math.min(0.68, gap * (0.22 + 0.7 * advance));
    }
  }
  const clumps = roots.map(makeClump);
  clumpCache.set(cell, clumps);
  return clumps;
}

export function drawCrystalGround(
  ctx: CanvasRenderingContext2D,
  cell: PaintCell & { farShore?: (x: number) => number },
  xy: Point,
  neighbors: (PaintCell | undefined)[] = [],
) {
  if (!soil.naturalWidth) return;
  const clumps = crystalClumps(cell, xy, neighbors);
  const image = atScale(ctx, soil, 3.5);
  const sw = image.width / 2,
    sh = image.height / 2;
  for (let i = 0; i < clumps.length; i++) {
    const p = clumps[i],
      patch = Math.floor(hash(cell.q, cell.r, 71 + i) * 4);
    const width = p.width * 1.8 + 0.24;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(1, scenePitch);
    ctx.rotate((hash(cell.q, cell.r, 93 + i) - 0.5) * 1.8);
    ctx.globalAlpha *= 0.57;
    ctx.drawImage(
      image,
      (patch % 2) * sw,
      Math.floor(patch / 2) * sh,
      sw,
      sh,
      -width / 2,
      -width * 0.3,
      width,
      width * 0.62,
    );
    ctx.restore();
  }
}
