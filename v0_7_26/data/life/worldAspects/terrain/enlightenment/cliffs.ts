import type { WorldMineral } from '../../../../../types/worldScenery';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

const smooth = (v: number) => {
  v = clamp(v);
  return v * v * (3 - 2 * v);
};

const bell = (x: number, w: number) => Math.exp((-x * x) / (w * w));

const mix = (a, b, t: number) => a + (b - a) * t;

const paints = new WeakMap();

function getStone(texture) {
  if (paints.has(texture)) return paints.get(texture);
  const canvas = document.createElement('canvas');
  const w = (canvas.width = texture.width),
    h = (canvas.height = texture.height);
  const ctx = terrainContext(canvas, { willReadFrequently: true });
  ctx.drawImage(texture, 0, 0);
  const rgba = ctx.getImageData(0, 0, w, h).data,
    depth: Uint16Array[] = [];
  for (let row = 0; row < 2; row++) {
    const bottoms = new Uint16Array(w);
    for (let x = 0; x < w; x++) {
      for (let y = h / 3 - 1; y > 0; y--)
        if (rgba[(((row * h) / 3 + y) * w + x) * 4 + 3] > 200) {
          bottoms[x] = y;
          break;
        }
    }
    depth.push(bottoms);
  }
  const result = { w, h: h / 3, rgba, depth };
  paints.set(texture, result);
  return result;
}

// The top of each exposed face follows the shared coast. Its bottom and
// fracture outlines come from the painted rock's own alpha silhouette.
export type CliffPoint = [x: number, y: number, mineral?: WorldMineral];
export function makeCliffFace(
  run: CliffPoint[],
  texture: HTMLImageElement,
  seed: number,
  isMainland: boolean,
  geology: {
    start: CliffPoint | null;
    end: CliffPoint | null | undefined;
    width: number;
    centre: number;
    front: number;
    fits?: (x: number, y: number) => boolean;
  },
  density = 336,
) {
  if (run.length < 2) return;
  const left = run[run.length - 1][0],
    right = run[0][0],
    span = right - left;
  if (span < 0.045) return;
  const phase = Math.sin(seed * 11.793) * 18.32;

  const x = Math.floor(left * density) / density,
    top = Math.min(...run.map((p) => p[1])) - 0.009;
  const columns = Math.ceil((right - x) * density) + 1;
  const reach = run.reduce(
    (d, p, i) => (i ? d + Math.hypot(p[0] - run[i - 1][0], p[1] - run[i - 1][1]) : 0),
    0,
  );
  const facing = smooth((span / reach - 0.14) / 0.63);
  const paint = getStone(texture),
    row = Math.abs(Math.floor(phase * 59)) % 2;
  const scale = isMainland ? 369 : 296;
  const sourceX = (position: number) => ((position % paint.w) + paint.w) % paint.w;
  let nextProbe = -Infinity,
    lastY = 0,
    clearance = 0;
  const openAt = (p) => p === geology.start || p === geology.end;
  const rightTurnsIn = !openAt(run[0]) && run[Math.min(run.length - 1, 4)][1] < run[0][1];
  const leftTurnsIn =
    !openAt(run[run.length - 1]) && run[run.length - 1][1] > run[Math.max(0, run.length - 5)][1];
  const rim = new Float32Array(columns),
    base = new Float32Array(columns);
  const pigmentX = new Float32Array(columns),
    startY = new Float32Array(columns),
    verticalScale = new Float32Array(columns);
  const mineral = new Array<WorldMineral | undefined>(columns);
  let cursor = run.length - 1,
    bottom = top,
    along = left * scale + phase * 103,
    previousY;
  for (let i = 0; i < columns; i++) {
    const xx = x + (i + 0.5) / density;
    if (xx < left || xx > right) continue;
    while (cursor > 1 && xx > run[cursor - 1][0]) cursor--;
    const a = run[cursor],
      b = run[cursor - 1],
      t = clamp((xx - a[0]) / (b[0] - a[0] || 1));
    const y = mix(a[1], b[1], t);
    if (previousY !== undefined) along += scale * Math.hypot(1 / density, (y - previousY) * 0.75);
    previousY = y;
    const sx = (pigmentX[i] = sourceX(along)),
      sx0 = Math.floor(sx),
      fx = sx - sx0;
    const paintedEnd = mix(paint.depth[row][sx0], paint.depth[row][(sx0 + 1) % paint.w], fx);
    // The source illustration includes a strip of yellow sod above the
    // limestone. A foreign biome exposes the mineral below that strip.
    mineral[i] = a[2] ?? b[2];
    const cap = isMainland ? 34 : 13;
    const available = Math.max(0, paintedEnd - cap);
    const shoulders = geology.width * 0.28 + 0.5;
    const core = bell(xx - geology.centre, shoulders);
    const weather = 0.035 * Math.sin(xx * 2 + phase) + 0.025 * Math.sin(xx * 4.5 - phase);
    const reveal = isMainland
      ? 0.43 + 0.13 * Math.sin(0.9 * xx + phase) + weather
      : 0.75 + 0.22 * core + weather;
    // Reduce exposed height as a flank turns away. The texture continues
    // into that turn with its original bottom ink contour intact.
    const endDistance = Math.min(
      leftTurnsIn ? Infinity : xx - left,
      rightTurnsIn ? Infinity : right - xx,
    );
    const endWidth = Math.min(span * 0.34, 0.84);
    const end = clamp(endDistance / endWidth);
    // A recessed joint divides the short outer buttress from the deeper
    // wall. A continuous ramp here cuts straight across every painted bed.
    const shoulder = smooth(end / 0.17) * (0.63 - 0.38 * smooth((end - 0.24) / 0.18));
    const turn = shoulder + 0.75 * smooth((end - 0.41) / 0.5);
    let depth = available * clamp(reveal) * turn * facing;
    const yScale = isMainland ? scale : scale / (1 + 0.29 * core);
    // Let the geology run behind the silhouette. Pulling the painting up
    // from the foot makes the horizontal beds curl over each rock tooth.
    startY[i] = cap;
    verticalScale[i] = yScale / density;
    if (geology.fits && !isMainland) {
      if (xx >= nextProbe || Math.abs(y - lastY) > 0.04) {
        nextProbe = xx + 0.048;
        lastY = y;
        clearance = 1.55;
        if (!geology.fits(xx, y + clearance)) {
          let lo = 0,
            hi = clearance;
          for (let n = 0; n < 5; n++) {
            const d = (lo + hi) * 0.5;
            if (geology.fits(xx, y + d)) lo = d;
            else hi = d;
          }
          clearance = lo;
        }
      }
      const room =
        clearance * (0.61 + 0.065 * Math.sin(xx * 13 + phase) + 0.035 * Math.sin(xx * 32 - phase));
      depth = Math.min(depth, room * yScale);
    }
    rim[i] = (y - top) * density;
    base[i] = rim[i] + (depth / yScale) * density;
    bottom = Math.max(bottom, y + depth / yScale);
  }
  // At an exposed edge the stone breaks along its drawn bedding. Find an
  // adjacent pigment boundary near the projected foot and carry it through
  // neighbouring columns so a ledge does not end in a smooth diagonal slice.
  const breaks = new Float32Array(columns);
  for (let i = 0; i < columns; i++) {
    const height = base[i] - rim[i];
    if (height < 9) continue;
    const sx = Math.floor(pigmentX[i]),
      dy = verticalScale[i];
    const target = startY[i] + height * dy;
    const radius = Math.min(10, (target - startY[i]) * 0.24);
    const last = paint.depth[row][sx],
      pixels = paint.rgba;
    let bestCost = Infinity,
      fracture = target;
    for (
      let sy = Math.max(2, Math.floor(target - radius));
      sy <= Math.min(last - 2, target + radius);
      sy++
    ) {
      const k = ((row * paint.h + sy) * paint.w + sx) * 4 + 1;
      const darkness =
        pixels[k] - 0.5 * Math.abs(pixels[k + paint.w * 8] - pixels[k - paint.w * 8]);
      const cost = darkness + Math.abs(sy - target) * 1.9;
      if (cost < bestCost) {
        fracture = sy;
        bestCost = cost;
      }
    }
    breaks[i] = ((fracture - target) * 0.72) / dy;
  }
  for (let i = 4; i < columns - 4; i++) {
    let offset = 0;
    for (let k = -4; k <= 4; k++) offset += breaks[i + k] * (5 - Math.abs(k));
    base[i] += offset / 25;
    bottom = Math.max(bottom, top + base[i] / density);
  }
  // Only the free, naturally pointed portion of this rear rock spur hangs
  // below the ledges. Both crop ends are already up inside the solid face.
  const coreColumn = Math.round((geology.centre - x) * density);
  const midRun = coreColumn > columns * 0.15 && coreColumn < columns * 0.85;
  const buttress =
    !isMainland &&
    geology.width > 6.7 &&
    midRun &&
    (!geology.fits || geology.fits(geology.centre, top + base[coreColumn] / density + 1.16)) &&
    Math.abs(top + rim[coreColumn] / density - geology.front) < 0.18;
  const sourceScale = 176;
  const buttressY = buttress ? base[coreColumn] - 0.13 * density : 0;
  const sourceTop = 174;
  if (buttress)
    bottom = Math.max(
      bottom,
      top + (buttressY + 1) / density + (paint.h - sourceTop) / sourceScale,
    );
  const canvas = document.createElement('canvas');
  canvas.width = columns;
  canvas.height = Math.ceil((bottom - top) * density) + 2;
  const ctx = terrainContext(canvas),
    raster = ctx.createImageData(columns, canvas.height),
    out = raster.data;
  if (buttress) {
    for (let i = 0; i < columns; i++) {
      const sx = 230 + ((i - coreColumn) * sourceScale) / density;
      if (sx < 0 || sx > 458) continue;
      const ix = Math.floor(sx),
        fx = sx - ix;
      const embedded = Math.min(buttressY, base[i] - 0.19 * density);
      for (let y = Math.max(0, Math.floor(base[i]) - 3); y < canvas.height; y++) {
        const sy = sourceTop + ((y - embedded) * sourceScale) / density;
        if (sy < sourceTop || sy >= paint.h - 1) continue;
        const iy = Math.floor(sy),
          fy = sy - iy,
          src = ((2 * paint.h + iy) * paint.w + ix) * 4;
        const dst = (y * columns + i) * 4,
          p = paint.rgba;
        for (let c = 0; c < 4; c++) {
          const k = src + c;
          out[dst + c] = mix(
            mix(p[k], p[k + 4], fx),
            mix(p[k + paint.w * 4], p[k + paint.w * 4 + 4], fx),
            fy,
          );
        }
      }
    }
  }
  for (let i = 0; i < columns; i++) {
    const lip = rim[i],
      foot = base[i],
      height = foot - lip;
    if (height <= 0) continue;
    const sx = pigmentX[i],
      ix = Math.floor(sx),
      fx = sx - ix;
    const dy = verticalScale[i];
    const y0 = Math.max(0, Math.floor(lip)),
      y1 = Math.min(canvas.height, Math.ceil(foot) + 1);
    const east = ix < paint.w - 1 ? 4 : 4 * (1 - paint.w);
    for (let y = y0; y < y1; y++) {
      const sy = clamp(startY[i] + (y + 0.5 - lip) * dy, 0, paint.h - 1);
      const iy = Math.floor(sy),
        fy = sy - iy,
        source = ((row * paint.h + iy) * paint.w + ix) * 4;
      const south = iy < paint.h - 1 ? paint.w * 4 : 0,
        index = (y * columns + i) * 4;
      const backAlpha = out[index + 3] / 255,
        br = out[index],
        bg = out[index + 1],
        bb = out[index + 2];
      for (let c = 0; c < 4; c++) {
        const p = paint.rgba,
          k = source + c;
        out[index + c] = mix(
          mix(p[k], p[k + east], fx),
          mix(p[k + south], p[k + south + east], fx),
          fy,
        );
      }
      const seam = mineral[i];
      if (seam) {
        const luminance = 0.24 * out[index] + 0.6 * out[index + 1] + 0.16 * out[index + 2];
        for (let channel = 0; channel < 3; channel++)
          out[index + channel] = luminance * seam.tint[channel] + seam.offset[channel];
      }
      const underside = 1 - smooth((foot - y) / Math.max(2.4, Math.min(10, height * 0.16)));
      const ink = 0.18 * underside;
      out[index] = mix(out[index], 56, ink);
      out[index + 1] = mix(out[index + 1], 54, ink);
      out[index + 2] = mix(out[index + 2], 59, ink);
      const frontAlpha = (out[index + 3] / 255) * clamp(y + 1 - lip) * clamp(foot - y);
      const backVisible = backAlpha * (1 - frontAlpha),
        alpha = frontAlpha + backVisible;
      if (backVisible > 0) {
        out[index] = (frontAlpha * out[index] + backVisible * br) / alpha;
        out[index + 1] = (frontAlpha * out[index + 1] + backVisible * bg) / alpha;
        out[index + 2] = (frontAlpha * out[index + 2] + backVisible * bb) / alpha;
      }
      out[index + 3] = 255 * alpha;
    }
  }
  ctx.putImageData(raster, 0, 0);
  // The waterfall survey samples vertical strips. Keep just the coverage
  // channel so it never needs to read the painted cliff back from the GPU.
  const coverage = new Uint8Array(columns * canvas.height);
  for (let i = 0; i < coverage.length; i++) coverage[i] = out[i * 4 + 3];
  return {
    paper: canvas,
    coverage,
    rim,
    x,
    y: top,
    width: columns / density,
    height: canvas.height / density,
  };
}

/** A receding turf edge, where the front cliff is hidden by the meadow. */
export function makeTurningTurf(
  points: number[][],
  image: HTMLImageElement,
  seed: number,
  density = 180,
) {
  if (points.length < 2) return;
  const margin = 0.081;
  const x = Math.min(...points.map((p) => p[0])) - margin;
  const y = Math.min(...points.map((p) => p[1])) - margin;
  const right = Math.max(...points.map((p) => p[0])) + margin;
  const foot = Math.max(...points.map((p) => p[1])) + margin;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil((right - x) * density);
  canvas.height = Math.ceil((foot - y) * density);
  const ctx = terrainContext(canvas);
  let walked = Math.abs(seed) * 0.617;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      dx = b[0] - a[0],
      dy = b[1] - a[1];
    const length = Math.hypot(dx, dy);
    if (length < 0.0001) continue;
    walked += length;
    const nx = -dy / length,
      ny = dx / length;
    const source = (walked * 201) % (image.width - 24);
    const amount = 0.041 + 0.014 * Math.sin(walked * 4.9) + 0.007 * Math.cos(walked * 17);
    ctx.setTransform(
      (dx / length) * density,
      (dy / length) * density,
      nx * density,
      ny * density,
      (a[0] - x - 0.005 * nx) * density,
      (a[1] - y - 0.005 * ny) * density,
    );
    ctx.drawImage(
      image,
      source,
      0,
      Math.min(24, length * 201),
      image.height,
      0,
      0,
      length + 0.0035,
      amount,
    );
  }
  return { paper: canvas, x, y, width: canvas.width / density, height: canvas.height / density };
}
