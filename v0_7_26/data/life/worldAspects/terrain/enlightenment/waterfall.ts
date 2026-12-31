import { paintFall, spread } from './falls';
import { scenePitch } from '../../../../../util/worldSceneSite';

const mix = (a, b, t: number) => a + (b - a) * t;

const clamp = (x: number) => Math.min(1, Math.max(0, x));

const smooth = (x: number) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};

const tau = 2 * Math.PI;

// Locate the bank-to-bank section that contains a particular point on the lip.
// The lip runs obliquely across several sections at bends in the coastline.
function riverApproach(rows, lip) {
  const section = (r, u: number) => ({ x: mix(r[3], r[5], u), y: mix(r[4], r[6], u) * scenePitch });
  let nearest = 0,
    fraction = 0,
    best = Infinity;
  for (let i = 0; i < rows.length; i++) {
    const a = section(rows[i], 0),
      b = section(rows[i], 1),
      dx = b.x - a.x,
      dy = b.y - a.y;
    const u = clamp(((lip.x - a.x) * dx + (lip.y - a.y) * dy) / (dx * dx + dy * dy || 1));
    const p = section(rows[i], u),
      distance = Math.hypot(p.x - lip.x, p.y - lip.y);
    if (distance < best) {
      best = distance;
      nearest = i;
      fraction = u;
    }
  }
  const r = rows[nearest],
    p = section(r, fraction);
  function upstream(d) {
    const target = r[0] - d;
    let k = nearest;
    while (k > 0 && rows[k][0] > target) k--;
    const a = rows[k],
      b = rows[Math.min(nearest, k + 1)],
      u = clamp((target - a[0]) / (b[0] - a[0] || 1));
    const v = section(a, fraction),
      w = section(b, fraction);
    return { x: lip.x + mix(v.x, w.x, u) - p.x, y: lip.y + mix(v.y, w.y, u) - p.y };
  }
  const back = upstream(0.27),
    length = Math.hypot(lip.x - back.x, lip.y - back.y) || 1;
  return {
    upstream,
    projection: length / 0.27,
    dx: (lip.x - back.x) / length,
    dy: (lip.y - back.y) / length,
  };
}

function gridNoise() {
  const size = 64,
    values = new Float32Array(size * size);
  let seed = 74231;
  for (let i = 0; i < values.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    values[i] = seed / 4294967296;
  }
  return (x: number, y: number, repeat = 64) => {
    const ix = Math.floor(x),
      iy = Math.floor(y),
      u = smooth(x - ix),
      v = smooth(y - iy);
    const r = (((iy % repeat) + repeat) % repeat) << 6,
      s = ((((iy + 1) % repeat) + repeat) % repeat) << 6;
    const a = ix & 63,
      b = (ix + 1) & 63;
    return mix(mix(values[r + a], values[r + b], u), mix(values[s + a], values[s + b], u), v);
  };
}

// One sheet of moving pigment serves all the falls. The along-stream axis
// wraps in travel time; sampling between rows keeps the slow motion smooth.
const textureWidth = 256,
  textureHeight = 512;

function fallingPigment(source) {
  const noise = gridNoise(),
    material = new Float32Array(textureWidth * textureHeight);
  for (let row = 0; row < textureHeight; row++) {
    const v = row / textureHeight;
    for (let x = 0; x < textureWidth; x++) {
      const u = x / textureWidth;
      const wash = noise(u * 29, 5 * v, 5);
      const foam = noise(u * 63 + 1.7 * wash, 15 * v + 0.5 * wash, 15);
      const detail = noise(u * 121, 29 * v + 0.55 * foam, 29);
      // The native painting supplies bristles and broken edges to the foam.
      const srcX = Math.min(64, Math.floor(u * 65));
      const srcY = 50 + Math.floor(256 * (0.5 - 0.5 * Math.cos(tau * v)));
      const brush = source[(srcX + 65 * srcY) * 4 + 1] / 255;
      const washLight = (wash - 0.5) * 0.88;
      const froth = smooth((wash * 0.46 + foam * 0.39 + detail * 0.15 - 0.42) / 0.43);
      material[row * textureWidth + x] =
        washLight + 0.45 * froth + 0.45 * froth * smooth((detail + 0.5 * brush - 0.68) / 0.3);
    }
  }
  return material;
}

export function prepareFallingWater(pigment: Uint8ClampedArray) {
  const material = fallingPigment(pigment);
  return (flow) => makeFall(flow, pigment, material);
}

function makeFall(flow, pigment: Uint8ClampedArray, material: Float32Array) {
  const noise = gridNoise(),
    ribCount = 80,
    rowCount = 120,
    scale = 224;
  const ribs = Array.from({ length: ribCount + 1 }, (_, i: number) => {
    const lip = flow.rim((i / ribCount) * 2 - 1);
    return { lip, ...riverApproach(flow.rows, lip) };
  });
  const mid = flow.rim(0),
    start = flow.island ? -0.22 : -0.16;
  const frontOfLip = Math.max(...ribs.map((r) => r.lip.y)) + 0.06;
  const widthAtLip = Math.hypot(
    ribs[0].lip.x - ribs[ribCount].lip.x,
    ribs[0].lip.y - ribs[ribCount].lip.y,
  );
  let rockDepth = 0;
  if (flow.cliffDepthAt) {
    for (let i = 0; i <= ribCount; i += 8) {
      const p = ribs[i].lip;
      rockDepth = Math.max(rockDepth, p.y - mid.y + flow.cliffDepthAt(p.x, p.y));
    }
  }
  const ordinaryHeight = flow.height ?? 2.45;
  // The archipelago hangs above one cloud deck. Changing its painted
  // cliff relief must not move that deck or shorten its waterfalls.
  const minimumDrop = flow.island ? 5.65 : ordinaryHeight;
  const dropHeight = Math.max(minimumDrop, rockDepth + 1.45, rockDepth * 1.45);
  const flightTime = Math.sqrt(dropHeight / 2.15);
  // Launch with the current measured across the mouth. A common tangent
  // keeps neighbouring filaments together even on an oblique coastline.
  const centre = ribs[ribCount >> 1];
  const exitSpeed = Math.min(0.26, Math.max(0.105, widthAtLip * 0.33));
  const horizontalRun = 0.6 * exitSpeed * flightTime;
  const shoulder = Math.min(0.18, 0.075 + 0.14 * widthAtLip);
  const rockEnd = Math.sqrt(rockDepth / dropHeight);
  function position(i: number, t: number) {
    const { lip, upstream, projection } = ribs[i];
    if (t < 0) return upstream((-t * (horizontalRun + 7 * shoulder)) / Math.max(0.45, projection));
    // The surface follows the rounded rock lip before it breaks away. The
    // free sheet below takes only the residual horizontal momentum with it.
    if (flow.arch) return flow.arch(lip, (2 * i) / ribCount - 1, t);
    const advance = horizontalRun * t + shoulder * -Math.expm1(-7 * t);
    return {
      x:
        lip.x +
        centre.dx * advance +
        spread(flow, lip, mid, centre, i / ribCount, t, widthAtLip) +
        widthAtLip *
          (0.06 * Math.sin(6 * t + flow.seed * 32) * t * t +
            0.12 * t * t * (noise((7 * i) / ribCount, flow.seed * 16) - 0.5) -
            (flow.ravine ? 0.46 : 0) * smooth((t - 0.55) * 2.1)),
      y: lip.y + centre.dy * advance + dropHeight * t * t,
    };
  }

  let horizon = 1;
  if (flow.fits) {
    for (let j = 5; j <= 25; j++) {
      const t = j / 25;
      if (
        [0, ribCount >> 1, ribCount].some((i) => {
          const p = position(i, t);
          return !flow.fits(p.x, p.y);
        })
      ) {
        horizon = (j - 1) / 25;
        break;
      }
    }
  }
  const mesh: { x: number; y: number; u: number; t: number }[] = [],
    bounds = { x: Infinity, y: Infinity, r: -Infinity, b: -Infinity };
  for (let j = 0; j <= rowCount; j++) {
    const t = mix(start, 1, j / rowCount);
    for (let i = 0; i <= ribCount; i++) {
      const p = position(i, t);
      bounds.x = Math.min(bounds.x, p.x);
      bounds.y = Math.min(bounds.y, p.y);
      bounds.r = Math.max(bounds.r, p.x);
      bounds.b = Math.max(bounds.b, p.y);
      mesh.push({ ...p, u: i / ribCount, t });
    }
  }
  const silhouette = new Path2D();
  for (let j = 0; j <= rowCount; j++) {
    const p = mesh[j * (ribCount + 1)];
    if (!j) silhouette.moveTo(p.x, p.y);
    else silhouette.lineTo(p.x, p.y);
  }
  if (flow.arch)
    for (let i = 1; i < ribCount; i++) {
      const p = mesh[rowCount * (ribCount + 1) + i];
      silhouette.lineTo(p.x, p.y);
    }
  for (let j = rowCount; j >= 0; j--) {
    const p = mesh[j * (ribCount + 1) + ribCount];
    silhouette.lineTo(p.x, p.y);
  }
  silhouette.closePath();
  const bleed = 2.5;
  bounds.x -= bleed / scale;
  bounds.y -= bleed / scale;
  bounds.r += bleed / scale;
  bounds.b += bleed / scale;
  const width = Math.ceil((bounds.r - bounds.x) * scale) + 2,
    height = Math.ceil((bounds.b - bounds.y) * scale) + 2;
  const uMap: Float32Array = new Float32Array(width * height),
    tMap: Float32Array = new Float32Array(width * height).fill(-2);
  for (const p of mesh) {
    p.x = (p.x - bounds.x) * scale;
    p.y = (p.y - bounds.y) * scale;
  }
  function triangle(a, b, c) {
    const x1 = b.x - a.x,
      y1 = b.y - a.y,
      x2 = c.x - a.x,
      y2 = c.y - a.y,
      det = x1 * y2 - x2 * y1;
    if (Math.abs(det) < 0.0001) return;
    const left = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x))),
      right = Math.ceil(Math.max(a.x, b.x, c.x));
    const top = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y))),
      bottom = Math.ceil(Math.max(a.y, b.y, c.y));
    for (let y = top; y < bottom; y++)
      for (let x = left; x < right; x++) {
        const dx = x + 0.5 - a.x,
          dy = y + 0.5 - a.y,
          f = (dx * y2 - dy * x2) / det,
          g = (dy * x1 - dx * y1) / det;
        if (f < 0 || g < 0 || f + g > 1) continue;
        const k = y * width + x;
        uMap[k] = a.u + (b.u - a.u) * f + (c.u - a.u) * g;
        tMap[k] = a.t + (b.t - a.t) * f + (c.t - a.t) * g;
      }
  }
  for (let j = 0; j < rowCount; j++)
    for (let i = 0; i < ribCount; i++) {
      const k = j * (ribCount + 1) + i;
      triangle(mesh[k], mesh[k + 1], mesh[k + ribCount + 1]);
      triangle(mesh[k + 1], mesh[k + ribCount + 2], mesh[k + ribCount + 1]);
    }

  // Give the colour sampler a narrow gutter outside both wet edges. The
  // actual silhouette is antialiased by Canvas at the final camera scale.
  // Without this bleed, magnification still reveals transparent square texels.
  for (const side of [0, ribCount]) {
    let last, outerLast;
    for (let j = 0; j <= rowCount; j++) {
      const index = j * (ribCount + 1) + side,
        p = mesh[index],
        inside = mesh[index + (side ? -1 : 1)];
      const a = mesh[Math.max(0, j - 1) * (ribCount + 1) + side],
        b = mesh[Math.min(rowCount, j + 1) * (ribCount + 1) + side];
      let nx = a.y - b.y,
        ny = b.x - a.x;
      const length = Math.hypot(nx, ny) || 1;
      const sign = nx * (inside.x - p.x) + ny * (inside.y - p.y) > 0 ? -1 : 1;
      nx *= (sign * bleed) / length;
      ny *= (sign * bleed) / length;
      const outer = { ...p, x: p.x + nx, y: p.y + ny };
      if (last) {
        triangle(last, outerLast, p);
        triangle(outerLast, outer, p);
      }
      last = p;
      outerLast = outer;
    }
  }

  const fall = paintFall({
    flow,
    pigment,
    material,
    textureWidth,
    textureHeight,
    noise,
    width,
    height,
    widthAtLip,
    scale,
    seed: flow.seed,
    bounds,
    start,
    frontOfLip,
    position,
    ribCount,
    silhouette,
    uMap,
    tMap,
    rockEnd,
    flightTime,
    horizon,
  });
  // position survives with the spray. Do not pin the former
  // terrain renderer or triangle raster when a fall is reused.
  flow = { arch: flow.arch, seed: flow.seed, ravine: flow.ravine, facing: flow.facing };

  return fall;
}
