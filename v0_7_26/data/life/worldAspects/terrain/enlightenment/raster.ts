// CPU-only kernels. The native bundle runs this module in a worker or
// directly when workers are unavailable. No renderer state crosses over.

interface InkStrip {
  width: number;
  w: number;
  h: number;
  p: Uint8ClampedArray;
}
export interface RimPoint {
  x: number;
  y: number;
  s: number;
  drop: number;
  fullDrop: number;
  color: number[];
  light: number;
  edge: number;
  cut: number;
  slope: number;
}
interface CliffInput {
  kind: 'cliff';
  part: [RimPoint, RimPoint][];
  origin: number;
  density: number;
  stone: InkStrip;
  crags: InkStrip;
  bounds: { x0: number; x1: number; y0: number; y1: number };
}
interface Mask {
  cols: number;
  rows: number;
  coverage: Uint8ClampedArray;
}
export interface FallInput {
  kind: 'fall';
  levels: Mask[];
  grid: Float32Array;
  width: number;
  height: number;
  uMap: Float32Array;
  tMap: Float32Array;
  seed: number;
  span: number;
  shelf: boolean;
  rear: boolean;
  visibleTime: number;
  start: number;
  flightTime: number;
  rockEnd: number;
  pigment: Uint8ClampedArray;
  textureWidth: number;
  textureHeight: number;
  molten: boolean;
  island: boolean;
}
export type RasterInput = CliffInput | FallInput;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

const ease = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

const smooth = ease;

const mix = (a, b, t: number) => a + (b - a) * t;

// Read alternating sections in reverse so the strata never jump at
// texture boundaries.
function sheet(
  source: InkStrip,
  x: number,
  y: number,
  width: number,
  height: number,
  inset: number,
  scale: number,
  offset: number,
) {
  const left = x + inset,
    w = width - 2 * inset - 1,
    stride = 4 * source.w,
    ink = source.p;
  // Follow the island painter's bilinear reading of the limestone.
  // Weight by coverage so transparent ink beside a spur cannot darken it.
  return (u: number, v: number, rgb) => {
    if (v < 0 || v >= height) return 0;
    const s = (offset + u * scale) % (2 * w),
      t = s <= w ? s : 2 * w - s;
    const col = Math.min(w - 1, Math.floor(t)),
      row = Math.min(height - 2, Math.floor(v));
    const i = (y + row) * stride + 4 * (left + col),
      j = i + stride,
      fx = t - col,
      fy = Math.min(1, v - row);
    const a = (1 - fx) * (1 - fy) * ink[i + 3],
      b = fx * (1 - fy) * ink[i + 7],
      c = (1 - fx) * fy * ink[j + 3],
      d = fx * fy * ink[j + 7];
    const alpha = a + b + c + d;
    if (!alpha) return 0;
    for (let k = 0; k < 3; k++)
      rgb[k] = (a * ink[i + k] + b * ink[i + 4 + k] + c * ink[j + k] + d * ink[j + 4 + k]) / alpha;
    return Math.min(1, alpha / 255);
  };
}

// Each cross section follows its own plumb line. Traverse the strips
// in screen space, so a steep side cannot acquire a vertical tear.
function cliff({ part, origin, stone, crags, density, bounds: { x0, x1, y0, y1 } }: CliffInput) {
  const layer = sheet(stone, 0, 0, stone.w, stone.h, 30, 171, origin % 1024);
  const roots = sheet(
    crags,
    0,
    0,
    crags.width,
    crags.h,
    Math.floor(crags.width * 0.105),
    103,
    origin % 950,
  );
  const x = Math.floor(x0 * density) / density,
    y = Math.floor(y0 * density) / density;
  const w = Math.ceil((x1 - x) * density),
    h = Math.ceil((y1 - y) * density);
  let leftInk = w,
    rightInk = 0,
    topInk = h,
    bottomInk = 0;
  const data = new Uint8ClampedArray(w * h * 4);
  const depth = new Float32Array(w * h);
  const bed = new Float32Array(3),
    lower = new Float32Array(3);
  // Keep tiny setbacks in the outer silhouette in world space so the
  // same stone meets the sky between tiles and at every camera scale.
  const cuts = new Float64Array(h);
  for (let row = 0; row < h; row++) {
    const wy = y + (row + 0.5) / density;
    cuts[row] =
      0.064 * Math.sin(wy * 7.5) +
      0.038 * Math.sin(wy * 14 + 0.5) +
      0.017 * Math.sin(wy * 38) +
      0.009 * Math.sin(wy * 83);
  }
  const column = (p, wy, row: number) => {
    const h = wy - p.y;
    let x = p.x + p.slope * h;
    if (p.cut && h > 0) {
      x += p.cut * ease(h * 4) * cuts[row];
    }
    return x;
  };
  for (const [a, b] of part) {
    const start = Math.max(0, Math.floor((Math.min(a.y, b.y) - y) * density) - 1);
    const stop = Math.min(h, Math.ceil((Math.max(a.y, b.y) + 4.8 - y) * density));
    for (let row = start; row < stop; row++) {
      const wy = y + (row + 0.5) / density;
      const right = column(a, wy, row),
        left = column(b, wy, row);
      if (right <= left) continue;
      const first = Math.max(0, Math.ceil((left - x) * density - 0.5));
      const last = Math.min(w, Math.ceil((right - x) * density - 0.5));
      for (let i = first; i < last; i++) {
        const wx = x + (i + 0.5) / density;
        const f = (right - wx) / (right - left);
        const drop = wy - mix(a.y, b.y, f);
        const index = row * w + i;
        if (drop < -1 / density || (depth[index] && depth[index] <= drop)) continue;
        const u = mix(a.s, b.s, f);
        const z = Math.max(0, drop) / mix(a.drop, b.drop, f);
        // Erode the end of a ridge without compressing the painted beds
        // into the taper. Keep their scale the same along each stratum.
        const stoneDepth = Math.max(0, drop) / mix(a.fullDrop, b.fullDrop, f);
        const cover = layer(u, 37 + stoneDepth * 151, bed);
        const alpha = cover === 1 ? 1 : cover + (1 - cover) * roots(u, 9 + stoneDepth * 89, lower);
        if (!alpha) continue;
        const night = mix(a.color[3], b.color[3], f);
        const light = mix(a.light, b.light, f) * (1 - 0.26 * night);
        const exposed = cover / alpha;
        const edge = mix(a.edge, b.edge, f);
        const fracture =
          z + edge * (0.1 * Math.sin(wy * 28 + wx * 15) + 0.07 * Math.sin(wy * 18 - wx * 17));
        const outline = 1 - 0.39 * edge * ease((fracture - 2.95) / 0.16);
        const shade =
          light * (0.66 + 0.34 * exposed) * (1 - 0.21 * ease(stoneDepth * 0.63)) * outline;
        const haze = ease((stoneDepth - 0.26) / 3.1);
        const bank =
          stoneDepth + 0.24 * Math.sin(3.6 * wx + wy * 1.4) + 0.12 * Math.sin(2.6 * wy - 6.2 * wx);
        const mist = ease((bank - 1.22) / 2.32);
        const opacity =
          alpha * (1 - 0.93 * mist) * ease((3.7 - edge * 0.46 - fracture) / (0.38 - 0.3 * edge));
        const dest = index * 4;
        for (let k = 0; k < 3; k++) {
          const stoneColor = mix(lower[k], bed[k], exposed) * mix(a.color[k], b.color[k], f);
          const fog = mix(
            k === 0 ? 164 : k === 1 ? 197 : 211,
            k === 0 ? 39 : k === 1 ? 57 : 106,
            night,
          );
          data[dest + k] = mix(stoneColor * shade, fog, 0.82 * haze + 0.12 * night);
        }
        data[dest + 3] = 255 * opacity;
        if (data[dest + 3]) {
          leftInk = Math.min(leftInk, i);
          rightInk = Math.max(rightInk, i);
          topInk = Math.min(topInk, row);
          bottomInk = Math.max(bottomInk, row);
        }
        depth[index] = drop;
      }
    }
  }
  if (leftInk > rightInk) return;

  return { data, w, h, x, y, leftInk, rightInk, topInk, bottomInk };
}

// The waterfall's smooth, wrapping 64 by 64 noise lattice.
function noiseField(grid: Float32Array) {
  return (x: number, y: number) => {
    const i = Math.floor(x),
      j = Math.floor(y);
    const u = smooth(x - i),
      v = smooth(y - j);
    const r = (j & 63) << 6,
      s = ((j + 1) & 63) << 6;
    const a = i & 63,
      b = (i + 1) & 63;
    return mix(mix(grid[r + a], grid[r + b], u), mix(grid[s + a], grid[s + b], u), v);
  };
}

function curtain(
  {
    width,
    height,
    uMap,
    tMap,
    seed,
    span,
    shelf,
    rear,
    visibleTime,
    start,
    flightTime,
    rockEnd,
    pigment,
    textureWidth,
    textureHeight,
    molten,
    island,
  }: FallInput,
  { cols, rows, coverage }: Mask,
  noise: ReturnType<typeof noiseField>,
) {
  // A narrow fall can leave most of its bounding box empty. Pack the
  // pigment fields together for just the visible part of the curtain.
  const addressOf = (k: number) =>
    Math.floor(((Math.floor(k / cols) + 0.5) * height) / rows) * width +
    Math.floor((((k % cols) + 0.5) * width) / cols);
  const active: number[] = [];
  for (let i = 0; i < cols * rows; i++) {
    if (!coverage[4 * i + 3]) continue;
    const t = tMap[addressOf(i)];
    if (t >= start && t <= visibleTime) active.push(i);
  }
  let travel = new Float32Array(active.length);
  let column = new Float32Array(active.length);
  let froth = new Float32Array(active.length);
  let tone = new Float32Array(active.length);
  let lift = new Float32Array(active.length);
  let fringe = new Float32Array(active.length);
  let alpha = new Uint8ClampedArray(active.length);
  const rate = rear ? 0.25 : flightTime * 0.96;
  let left = cols,
    right = 0,
    top = rows,
    bottom = 0;
  let count = 0;
  for (const pixel of active) {
    const k = count;
    const address = addressOf(pixel);
    const t = tMap[address];
    const u = uMap[address],
      edge = Math.min(u, 1 - u);
    const fall = smooth(t / (shelf ? 0.26 : 0.48));
    const drift = smooth((t - 0.35) / 0.55);
    const swirl = noise(u * 6 + seed, t * 15) - 0.5;
    const roll = shelf ? smooth((t + 0.055) / 0.22) : 0;
    const sprayEdge = roll * smooth((0.27 - edge) / 0.25);
    const v =
      u +
      (0.016 + 0.09 * fall) * (noise(u * 4 + seed, t * 5) - 0.5) +
      0.025 * fall * Math.sin(u * 9 + 7 * t) +
      drift * (0.095 * swirl + 0.025 * Math.sin(23 * t + 9 * u));
    const grain =
      pigment[
        4 * (Math.floor(clamp(v) * 64) + 65 * Math.floor(61 + 259 * clamp(0.32 + t * 0.57))) + 1
      ] / 255;
    const fold = noise(v * (4 + span * 4) + seed * 12, 5 + t * 1.6);
    const thread = noise(v * (13 + 12 * span), seed * 23 + t * 1.4);
    const fray = 0.18 * noise(v * 10, seed * 31) + 0.075 * noise(v * 32, 9);
    const clear = smooth((t - rockEnd) / 0.21);
    const thin = smooth((t - 0.38) / 0.43) * clear;
    const margin =
      0.013 +
      fall * (0.025 + 0.055 * noise(v * 16, t * 6)) +
      sprayEdge * (0.065 + 0.19 * noise(v * 31 + seed, t * 13));
    const shoulder = t >= 0 || island ? 1 : smooth(edge / (-t * 1.6));
    const coverageAtLip = smooth((t - start) / (-start * 0.87)) * shoulder;
    const gate = rear
      ? 1 - smooth((t - 0.62) / 0.38)
      : smooth((visibleTime - t) / Math.min(0.18, visibleTime * 0.42));
    const breakup = Math.max(0.49 + fray * 0.8, rockEnd + 0.02 + fray * 0.22);
    const end = rear
      ? 1
      : 1 - smooth((t - breakup + swirl * 0.068) / Math.max(0.06, Math.min(0.285, 1 - breakup)));
    const air = rear
      ? 0
      : thin * smooth((0.57 - thread) / 0.45) * (0.5 + 0.42 * noise(v * 16, t * 11));
    alpha[k] =
      coverage[4 * pixel + 3] *
      coverageAtLip *
      gate *
      end *
      (1 - air) *
      mix(1, smooth(edge / margin), fall) *
      (1 - 0.56 * smooth((t - 0.71) / 0.17));
    if (!alpha[k]) continue;
    const x = pixel % cols,
      y = Math.floor(pixel / cols);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);

    // Rounded shoulder, bands of reflected sky, then aerated water in
    // free fall. The crest follows the painted folds across the lip.
    const crest = Math.exp(
      -(((t - (rear ? 0.22 : 0.065) - 0.072 * (thread - 0.5)) / (rear ? 0.18 : 0.096)) ** 2),
    );
    const flank = smooth((0.19 - edge) / 0.19);
    const face =
      0.21 * (fold - 0.5) + 0.21 * (thread - 0.5) + 0.25 * (grain - 0.46) + drift * swirl * 0.16;
    const shadow = (shelf ? 0.065 : 0.16) * Math.exp(-(((v - 0.82) / 0.155) ** 2));
    tone[k] = molten
      ? 0.49 + face * 1.18 - 0.23 * flank + 0.092 * crest - 0.07 * fall + (rear ? -0.18 * t : 0)
      : 0.385 +
        0.12 * fall +
        face -
        0.12 * flank -
        shadow * fall +
        crest * (0.118 + 0.17 * thread) +
        (rear ? -0.14 * t : 0.093 * thin);
    if (shelf && !molten) {
      const crestFoam = noise(u * 14 + seed, t * 23);
      tone[k] += roll * (0.043 + 0.06 * crestFoam) + 0.078 * crest * crestFoam + 0.046 * sprayEdge;
    }
    froth[k] = (molten ? 0.26 : 1) * (shelf ? 0.74 : 0.19) * smooth((t + 0.085) / 0.13);

    lift[k] =
      (molten ? 0.415 : 0.41) * (0.51 + 0.45 * smooth((t + 0.14) / 0.35)) * (0.74 + 0.55 * thread);
    fringe[k] = rear
      ? 0.25 * fall
      : Math.max(sprayEdge * 0.86, thin * (0.78 + 0.21 * smooth((0.7 - thread) / 0.56)));
    // Keep adjacent parcels together as they accelerate away from the
    // lip. Fine variations pull apart near the foot, exposing the cliff.
    travel[k] =
      textureHeight *
      ((t + 0.5) * rate + 0.043 * noise(v * 6 + seed, 2) + 0.018 * fold + 0.045 * drift * swirl);
    column[k] =
      (textureWidth - 2) *
      clamp(0.025 + v * ((shelf ? 0.32 : 0.147) + span * 0.23) + (shelf ? 0.34 : 0.59) * seed);
    active[count++] = pixel;
  }
  if (!count) return;
  // Retain only the visible curtain and a filtering gutter. Deep falls
  // can disappear behind a ledge within a few pixels of their crest.
  left = Math.max(0, left - 2);
  top = Math.max(0, top - 2);
  const sw = Math.min(cols, right + 3) - left;
  const sh = Math.min(rows, bottom + 3) - top;
  const wet = new Int32Array(count);
  for (let i = 0; i < count; i++) {
    const p = active[i];
    wet[i] = (Math.floor(p / cols) - top) * sw + (p % cols) - left;
  }
  if (count < travel.length * 0.8) {
    travel = travel.slice(0, count);
    column = column.slice(0, count);
    froth = froth.slice(0, count);
    tone = tone.slice(0, count);
    lift = lift.slice(0, count);
    fringe = fringe.slice(0, count);
    alpha = alpha.slice(0, count);
  }
  return { cols, rows, sw, sh, left, top, wet, column, travel, froth, tone, lift, fringe, alpha };
}

export function raster(job: RasterInput) {
  if (job.kind === 'cliff') return cliff(job);
  const noise = noiseField(job.grid);
  return job.levels.map((level) => curtain(job, level, noise));
}
