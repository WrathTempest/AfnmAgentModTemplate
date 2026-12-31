import type { Point } from '../../../../../screens/worldShaping/terrain/drawing';
import silveringUrl from '../../../../../assets/worldShaping/terrain/illusion/glass-silvering.webp';
import seamUrl from '../../../../../assets/worldShaping/terrain/illusion/glass-lip-seams.webp';
import strataUrl from '../../../../../assets/worldShaping/terrain/illusion/flats-illusion-shelves.webp';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
let silveringArt, seams, strata;
export async function glassReady() {
  [silveringArt, seams, strata] = await Promise.all(
    [silveringUrl, seamUrl, strataUrl].map((url: string) => atlasImage(url)),
  );
}

const basins = new WeakMap();

function area(points: number[][]) {
  return (
    points.reduce((total, a, i) => {
      const b = points[(i + 1) % points.length];
      return total + a[0] * b[1] - b[0] * a[1];
    }, 0) / 2
  );
}

function near(a: number[], b: number[]) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.0001;
}

function random(seed: number) {
  const n = Math.sin(seed * 19.843 + 13.41) * 41112.397;
  return n - Math.floor(n);
}

function boundary(source: number[][], hole: boolean, seed: number) {
  let loop = source.filter((p, i) => !i || !near(source[i - 1], p));
  if (loop.length && near(loop[0], loop[loop.length - 1])) loop = loop.slice(0, -1);
  if (loop.length < 3) return [];
  if (area(loop) > 0 !== !hole) loop = loop.toReversed();
  const result: number[][] = [];
  for (let i = 0; i < loop.length; i++) {
    const a = loop[(i + loop.length - 1) % loop.length],
      p = loop[i],
      b = loop[(i + 1) % loop.length];
    const da = Math.hypot(p[0] - a[0], p[1] - a[1]),
      db = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const dx = (p[0] - a[0]) / da,
      dy = (p[1] - a[1]) / da,
      ex = (b[0] - p[0]) / db,
      ey = (b[1] - p[1]) / db;
    // The narrow setting follows the sheet. Convex corners have a short
    // broken bevel; an inside corner stays wholly inside its owning tiles.
    const shift = Math.min(0.085, da * 0.1, db * 0.1) * (0.84 + random(seed + i) * 0.3);
    const denom = Math.max(0.15, 1 + dx * ex + dy * ey);
    const inset = [p[0] - ((dy + ey) * shift) / denom, p[1] + ((dx + ex) * shift) / denom];
    if (dx * ey - dy * ex > 0.08) {
      const before = Math.min(da * 0.16, 0.07 + random(seed + i * 3) * 0.16);
      const after = Math.min(db * 0.19, 0.06 + random(seed + i * 5) * 0.18);
      result.push(
        [inset[0] - dx * before, inset[1] - dy * before],
        [inset[0] + ex * after, inset[1] + ey * after],
      );
    } else {
      result.push(inset);
    }
  }
  return result;
}

function outline(loops: number[][][]) {
  const shape = new Path2D();
  for (const points of loops) {
    shape.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) shape.lineTo(points[i][0], points[i][1]);
    shape.closePath();
  }
  return shape;
}

function makeBasin(loops: number[][][]) {
  const ordered = loops
    .filter((loop) => loop.length > 2)
    .sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)));
  if (!ordered.length) return null;
  const [x, y] = ordered[0][0],
    seed = x * 73.37 + y * 39.29;
  const edges = ordered
    .map((loop, i: number) => boundary(loop, i !== 0, seed + i * 7.1))
    .filter((l) => l.length > 2);
  const xs = edges[0].map((p) => p[0]),
    ys = edges[0].map((p) => p[1]);
  return {
    edges,
    shape: outline(edges),
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
    seed,
  };
}

function face(ctx: CanvasRenderingContext2D, basin) {
  const { minX, maxX, minY, maxY, shape, seed } = basin;
  const w = maxX - minX,
    h = maxY - minY;
  // A distant reflection runs through the plane. The highlights are broad
  // enough to remain still as the player pans over the basin.
  ctx.fillStyle = '#998fa9';
  ctx.fill(shape, 'evenodd');
  if (silveringArt.naturalWidth) {
    ctx.save();
    ctx.clip(shape, 'evenodd');
    // A painted far horizon reads as a reflection in the crystal plane.
    // Crop the painting with its original aspect; a long seam doesn't
    // stretch the brushwork on a narrow plate.
    const sh = silveringArt.naturalHeight,
      sw = silveringArt.naturalWidth;
    const cover = Math.max(w / sw, h / sh);
    const sx = (sw - w / cover) * (0.5 + (random(seed) - 0.5) * 0.26);
    const sy = (sh - h / cover) * 0.42;
    ctx.globalAlpha *= 0.82;
    ctx.drawImage(
      silveringArt,
      Math.max(0, sx),
      Math.max(0, sy),
      w / cover,
      h / cover,
      minX,
      minY,
      w,
      h,
    );
    ctx.restore();
  }
}

const flakes = [0, 1, 2, 5, 6, 8, 10, 13, 15, 16, 17, 18];

function seam(
  ctx: CanvasRenderingContext2D,
  index: number,
  pos: number[],
  width: number,
  angle: number,
  flip: boolean,
) {
  if (!seams.naturalWidth) return;
  ctx.save();
  ctx.translate(pos[0], pos[1]);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);
  const h = (width * 122) / 304;
  ctx.drawImage(
    seams,
    (index % 4) * 304,
    Math.floor(index / 4) * 122,
    304,
    122,
    -width / 2,
    -h / 2,
    width,
    h,
  );
  ctx.restore();
}

function silvering(ctx: CanvasRenderingContext2D, basin) {
  const { edges, seed } = basin;
  let shelf,
    best = -Infinity;
  for (const loop of edges) {
    for (let i = 0; i < loop.length; i++) {
      const a = loop[i],
        b = loop[(i + 1) % loop.length];
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        len = Math.hypot(dx, dy);
      if (!len) continue;
      const ux = dx / len,
        uy = dy / len,
        nx = -uy,
        ny = ux;
      const strength = random(seed + i * 5.1);
      const place = (t: number, depth: number): Point => [
        a[0] + dx * t + nx * depth,
        a[1] + dy * t + ny * depth,
      ];
      // On a substantial sheet one near-facing edge exposes the continuation
      // of the local bedrock. It crosses both sides of the ground/glass seam.
      if (loop === edges[0] && ny < -0.73 && len > 0.44 && basin.maxX - basin.minX > 2.5) {
        const [x, y] = place(0.54, 0);
        const front = (y - basin.minY) / (basin.maxY - basin.minY);
        const score = front * 2.6 + Math.min(len, 1.2) * 0.31 + random(seed + i * 19) * 0.19;
        if (front > 0.66 && score > best) {
          best = score;
          shelf = {
            index: i,
            x,
            y,
            angle: Math.atan2(-dy, -dx),
            width: Math.min(1.09, 0.76 + len * 0.25),
          };
        }
      }
      // A rough foot of exposed rock supports the intact silver plane. The
      // little cuts along it are mutually connected to their parent ledge.
      const d = (0.022 + 0.032 * strength) * (0.72 + Math.max(0, ny) * 0.85);
      const c1 = place(0.19, -d * 0.78),
        c2 = place(0.54, -d * (1.18 + strength * 0.36)),
        c3 = place(0.77, -d * 0.26);
      ctx.fillStyle = ny < 0 ? '#9a8a9b' : '#8f829a';
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.lineTo(...c3);
      ctx.lineTo(...c2);
      ctx.lineTo(...c1);
      ctx.closePath();
      ctx.fill();
      const edge = 0.019 + strength * 0.016 + Math.max(0, ny) * 0.021;
      ctx.fillStyle = nx * 0.7 + ny * 0.45 > 0.16 ? '#dcd6e1' : '#aba6b9';
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.lineTo(...place(0.76, edge * 0.6));
      ctx.lineTo(...place(0.43, edge));
      ctx.lineTo(...place(0.18, edge * 0.62));
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ny < 0 ? '#746b80' : '#7c7285';
      ctx.lineWidth = 0.016;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
      if (len < 0.39) continue;
      if (strength > 0.5) {
        // Seams occur in a few short groups rather than at every corner.
        const sizes = [0.38, 0.17, 0.12];
        const center = 0.27 + 0.39 * random(seed + i * 7.27);
        const count = strength > 0.83 ? 3 : strength > 0.65 ? 2 : 1;
        const tangent = Math.atan2(uy, ux);
        const yaw = Math.atan2(Math.sin(tangent) * 0.55, Math.cos(tangent));
        const bearing = Math.asin(Math.sin(yaw) * (Math.cos(yaw) < 0 ? -1 : 1));
        for (let j = 0; j < count; j++) {
          const salt = seed * 3.77 + i * 7.17 + j * 3.91;
          const size = sizes[j] * (0.85 + random(salt) * 0.66);
          const t = Math.min(0.88, center + j * (0.13 + random(salt + 7) * 0.08));
          const at = place(t, -0.022 - j * 0.011);
          const stone = j
            ? flakes[Math.floor(random(salt + 15) * flakes.length)]
            : 15 + Math.floor(random(salt + 15) * 4);
          seam(
            ctx,
            stone,
            at,
            size,
            bearing * 0.39 + (random(salt + 33) - 0.5) * 0.17,
            random(salt + 71) > 0.51,
          );
        }
      }
      if (strength > 0.79) {
        const at = place(0.63, 0),
          fracture = place(0.59, 0.12 + random(seed + i * 2) * 0.063);
        ctx.beginPath();
        ctx.moveTo(...at);
        ctx.lineTo(...fracture);
        ctx.lineTo(...place(0.48, 0.14));
        ctx.strokeStyle = 'rgba(77,64,91,.45)';
        ctx.lineWidth = 0.009;
        ctx.stroke();
      }
    }
  }
  if (shelf && strata.naturalWidth) {
    const { x, y, width, angle, index } = shelf;
    // This subdued stratum is the actual flat-terrain painting. The portion
    // beneath the freshly cleaved shelf darkens the back-silver immediately
    // beside it, without drawing a generic shadow around the waterline.
    ctx.save();
    ctx.clip(basin.shape, 'evenodd');
    ctx.translate(x, y);
    ctx.rotate(angle * 0.7);
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha *= 0.54;
    ctx.drawImage(
      strata,
      480,
      96,
      240,
      96,
      -width * 0.68,
      -width * 0.19,
      width * 1.26,
      width * 0.26,
    );
    ctx.restore();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle * 0.72);
    ctx.globalAlpha *= 0.85;
    ctx.drawImage(strata, 0, 96, 240, 96, -width * 0.72, -width * 0.09, width * 1.55, width * 0.35);
    ctx.restore();
    seam(ctx, 18, [x, y + 0.008], width, angle * 0.7, random(seed + index) > 0.5);
  }
}

export function drawMirrorGlass(
  ctx: CanvasRenderingContext2D,
  loops: number[][][],
  crystals: {
    x: number;
    y: number;
    width: number;
    height: number;
    draw(ctx: CanvasRenderingContext2D): void;
  }[] = [],
) {
  if (!loops.length) return;
  if (!basins.has(loops)) basins.set(loops, makeBasin(loops));
  const basin = basins.get(loops);
  if (!basin) return;
  ctx.save();
  face(ctx, basin);
  if (crystals.length) {
    ctx.save();
    ctx.clip(basin.shape, 'evenodd');
    for (const crystal of crystals) {
      if (crystal.x + crystal.width / 2 < basin.minX || crystal.x - crystal.width / 2 > basin.maxX)
        continue;
      if (crystal.y + crystal.height < basin.minY || crystal.y > basin.maxY + 0.12) continue;
      ctx.save();
      ctx.globalAlpha *= 0.52;
      ctx.translate(0, 2 * crystal.y);
      ctx.scale(1, -1);
      crystal.draw(ctx);
      ctx.restore();
    }
    ctx.restore();
  }
  silvering(ctx, basin);
  ctx.restore();
}
