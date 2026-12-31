import type { Point } from '../../../../../screens/worldShaping/terrain/drawing';
import type { WindSurvey } from './winds';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
import mineralURL from '../../../../../assets/worldShaping/terrain/spectralAir/well-mineral.webp';
import { across, offsets, random } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';

const tau = Math.PI * 2;

const resolution = 112;

const directions = 512;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const mix = (a, b, t: number) => a + (b - a) * t;

const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

const frac = (v: number) => v - Math.floor(v);

const grit = new Float32Array(16384);

let noiseSeed = 703946;

for (let i = 0; i < grit.length; i++) {
  noiseSeed = (Math.imul(1664525, noiseSeed) + 1013904223) >>> 0;
  grit[i] = noiseSeed / 4294967296;
}

const hash = (x: number, y: number) => grit[(x & 127) + ((y & 127) << 7)];

function noise(x: number, y: number) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = smooth(x - i),
    v = smooth(y - j);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}

async function loadBrush() {
  const image = await atlasImage(mineralURL);
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = terrainContext(canvas, { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
}

// Three strips follow painted ledges on the October undeveloped Hollow Sky Well.
function pigment(brush, row: number, along: number, depth: number) {
  const u = 1 - Math.abs(2 * frac(along * 0.5) - 1);
  const i = 4 * (Math.round(u * 255) + 256 * (64 * row + Math.round(clamp(depth) * 63)));
  return brush[i] * 0.26 + brush[i + 1] * 0.61 + brush[i + 2] * 0.13;
}

function boundary(cells) {
  const keys = new Set(cells.map((c) => c.q + ',' + c.r));
  const edges: { x: number; z: number; dx: number; dz: number }[] = [];
  for (const c of cells)
    for (let i = 0; i < 6; i++) {
      const [dq, dr] = across[i];
      if (keys.has(c.q + dq + ',' + (c.r + dr))) continue;
      const [ax, az] = offsets[i],
        [bx, bz] = offsets[(i + 1) % 6];
      edges.push({ x: c.xy[0] + ax, z: c.xy[1] / scenePitch + az, dx: bx - ax, dz: bz - az });
    }
  return edges;
}

function clearance(x: number, z: number, edges) {
  let best = Infinity;
  for (const e of edges) {
    const rx = x - e.x,
      rz = z - e.z,
      t = clamp(rx * e.dx + rz * e.dz);
    const dx = rx - t * e.dx,
      dz = rz - t * e.dz;
    best = Math.min(best, dx * dx + dz * dz);
  }
  return Math.sqrt(best);
}

function profile(cells) {
  const edges = boundary(cells),
    root = cells[0];
  const centroid = cells.reduce(
    ([x, z], c) => [x + c.xy[0] / cells.length, z + c.xy[1] / scenePitch / cells.length],
    [0, 0],
  );
  // The throat stays inside the formation even in a bent, concave group.
  let best = -Infinity,
    cx = 0,
    cz = 0;
  for (const c of cells)
    for (const [ox, oz] of [[0, 0], ...offsets]) {
      const x = c.xy[0] + ox * 0.61,
        z = c.xy[1] / scenePitch + oz * 0.61;
      const score = clearance(x, z, edges) - 0.37 * Math.hypot(x - centroid[0], z - centroid[1]);
      if (score > best) {
        best = score;
        cx = x;
        cz = z;
      }
    }
  cx += (random(root, 34) - 0.5) * 0.16;
  cz += (random(root, 912) - 0.5) * 0.12;
  const rays = new Float32Array(directions),
    envelope = new Float32Array(directions);
  const guard = 0.15 + 0.02 * Math.min(4, Math.sqrt(cells.length));
  for (let i = 0; i < directions; i++) {
    const a = (i * tau) / directions,
      ux = Math.cos(a),
      uz = Math.sin(a);
    let travel = 0;
    // Stop at the first inset shoreline. A ray that passes through a narrow bay never
    // jumps to the distant shore, and no mineral lip approaches the outer hex mask.
    for (let step = 0; step < 200; step++) {
      const stride = clearance(cx + ux * travel, cz + uz * travel, edges) - guard;
      if (stride < 0.003) break;
      travel += stride;
    }
    rays[i] = Math.max(0.04, travel) * (root.wellScale ?? 1);
  }
  const inset = new Float32Array(directions);
  const strength = 0.012 + 0.0035 * Math.sqrt(cells.length);
  for (let i = 0; i < directions; i++) {
    let r = rays[i];
    for (let j = -74; j <= 74; j++) {
      r = Math.min(r, rays[(i + j + directions) % directions] + strength * Math.abs(j));
    }
    inset[i] = r;
  }
  for (let i = 0; i < directions; i++) {
    let total = 0,
      weight = 0;
    for (let j = -50; j <= 50; j++) {
      const w = Math.exp((-j * j) / 410);
      total += inset[(i + j + directions) % directions] * w;
      weight += w;
    }
    envelope[i] = Math.min(rays[i] * 0.985, total / weight);
  }
  let xx = 0,
    xz = 0,
    zz = 0,
    mass = 0;
  for (let i = 0; i < directions; i++) {
    const a = (i * tau) / directions,
      u = Math.cos(a),
      v = Math.sin(a),
      r2 = envelope[i] ** 2;
    mass += r2;
    xx += r2 * r2 * u * u;
    xz += r2 * r2 * u * v;
    zz += r2 * r2 * v * v;
  }
  const axis = Math.atan2(2 * xz, xx - zz) / 2,
    delta = Math.hypot(xx - zz, 2 * xz);
  const ellipse = {
    u: Math.cos(axis),
    v: Math.sin(axis),
    major: Math.sqrt((xx + zz + delta) / mass),
    minor: Math.sqrt((xx + zz - delta) / mass),
  };
  return { cx, cz, edges, envelope, root, ellipse };
}

function paintWell(cells, brush) {
  const { cx, cz, edges, envelope, root, ellipse } = profile(cells);
  const left = Math.min(...cells.map((c) => c.xy[0])) - 1;
  const right = Math.max(...cells.map((c) => c.xy[0])) + 1;
  const top = Math.min(...cells.map((c) => c.xy[1])) - 0.866026 * scenePitch;
  const bottom = Math.max(...cells.map((c) => c.xy[1])) + 0.866026 * scenePitch;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil((right - left) * resolution);
  canvas.height = Math.ceil((bottom - top) * resolution);
  const ctx = terrainContext(canvas),
    pixels = ctx.createImageData(canvas.width, canvas.height);
  const phase = random(root, 977) * tau,
    p2 = random(root, 64) * tau;
  const handed = random(root, 333) < 0.5 ? 1 : -1;
  const throat = 0.405 + random(root, 177) * 0.094;
  const size = Math.sqrt(cells.length),
    rate = 2 * Math.max(2, Math.round(1.3 + 0.65 * size));
  const randomPhase = random(root, 221) * 8;
  const slopeTurns = 3.04 + random(root, 83) * 0.91;
  const coreLean = 0.81 + 0.26 * random(root, 223);
  const wear = 0.012 + 0.008 * random(root, 498);
  const set = (i: number, r: number, g, b, alpha: number) => {
    pixels.data[i] = r;
    pixels.data[i + 1] = g;
    pixels.data[i + 2] = b;
    pixels.data[i + 3] = 255 * alpha;
  };
  for (const c of cells) {
    const [wx, wy] = c.xy,
      wz = wy / scenePitch;
    const local = edges.filter(
      (e) => Math.hypot(e.x + e.dx * 0.5 - wx, e.z + e.dz * 0.5 - wz) < 1.75,
    );
    const ymin = Math.max(0, Math.ceil((wy - 0.866026 * scenePitch - top) * resolution - 0.5));
    const ymax = Math.min(
      canvas.height - 1,
      Math.floor((wy + 0.866026 * scenePitch - top) * resolution - 0.5),
    );
    for (let iy = ymin; iy <= ymax; iy++) {
      const y = top + (iy + 0.5) / resolution,
        z = y / scenePitch;
      const halfWidth = 1 - Math.abs(z - wz) / Math.sqrt(3);
      const xmin = Math.max(0, Math.ceil((wx - halfWidth - left) * resolution - 0.5));
      const xmax = Math.min(
        canvas.width - 1,
        Math.floor((wx + halfWidth - left) * resolution - 0.5),
      );
      for (let ix = xmin; ix <= xmax; ix++) {
        const x = left + (ix + 0.5) / resolution,
          dx = x - cx,
          dz = z - cz;
        const a = Math.atan2(dz, dx);
        const ai = ((a < 0 ? a + tau : a) * directions) / tau,
          ia = Math.floor(ai);
        const radius = mix(envelope[ia % directions], envelope[(ia + 1) % directions], ai - ia);
        const radial = Math.hypot(dx, dz) / radius;
        if (radial > 1.11) continue;
        const edge = local.length ? clearance(x, z, local) : 1;
        const margin = smooth((edge - 0.06) / 0.1);
        const s = radial;
        if (!margin) continue;
        const tooth = noise(x * 11, z * 11) - 0.5,
          broad = noise(x * 2.8, z * 2.8) - 0.5;
        const fragment = noise(x * 25, z * 25) - 0.5,
          paper = hash(ix, iy) - 0.5;
        const winding = handed * a + phase;
        const lick = Math.sin(2 * a + phase) + 0.47 * Math.sin(3 * a + p2);
        const crest =
          0.779 + 0.041 * Math.cos(a + phase) + 0.041 * lick + 0.034 * broad + wear * tooth;
        const capWidth = 0.061 + 0.022 * Math.sin(3 * a + 0.9 + phase) + 0.029 * Math.cos(a - p2);
        const floorLine = Math.min(
          crest - 0.075,
          throat +
            0.158 * Math.sin(a) +
            0.067 * Math.cos(a + p2) +
            0.047 * Math.sin(2 * a + phase - 0.5) +
            0.037 * broad +
            0.012 * tooth,
        );
        const t = (s - floorLine) / (crest - floorLine);
        const h = (s - crest) / capWidth;
        const sun = Math.cos(a + 1.13);
        const i = (iy * canvas.width + ix) * 4;
        const along = rate * (a / tau + 0.5) + 0.015 * Math.sin(3 * a + p2) + randomPhase;
        let r,
          g,
          b,
          alpha = 1;
        if (t < 0) {
          // The floor slopes to a sideways throat. Broken silt strokes curl into it.
          const u = (dx * ellipse.u + dz * ellipse.v) / ellipse.major;
          const v = (dz * ellipse.u - dx * ellipse.v) / ellipse.minor;
          const hx = u + 0.07 * Math.cos(p2) + 0.039 * Math.sin(4 * v + phase);
          const hz = (v + 0.061 * Math.sin(phase) + hx * 0.12) * coreLean;
          const inner = Math.hypot(hx, hz),
            theta = Math.atan2(hz, hx);
          const windingAngle = theta * handed + phase;
          const cut =
            Math.pow(inner, 0.73) * (slopeTurns + 0.28 * Math.sin(theta + p2)) +
            windingAngle / tau +
            0.045 * Math.sin(2 * theta + phase) +
            0.038 * broad +
            0.017 * tooth;
          const turn = frac(cut),
            worn = smooth(inner / 0.095);
          // Broad shelves spiral down to the lee of the shaft. Broken tips expose a
          // dark lower face before the next sweep of compressed teal sediment.
          const shelf = smooth((turn - 0.07) / 0.105) * smooth((0.88 - turn) / 0.66);
          const darkEdge = Math.exp(-Math.pow((turn - 0.06) / 0.092, 2));
          const crestLine = Math.exp(-Math.pow((turn - 0.192) / 0.035, 2));
          const lamina = Math.exp(-Math.pow((turn - 0.298) / 0.022, 2));
          const light = clamp(0.65 + 0.25 * Math.sin(theta + inner * 6.2 - 0.55) + 0.28 * broad);
          const hatch = noise(x * 5.9 + z * 1.1, z * 4.2) - 0.5;
          const core = smooth((inner + 0.01) / 0.27),
            outer = smooth((0.03 - t) / 0.16);
          const soot =
            (1 - core) * 0.31 +
            0.24 * Math.exp(-((hx / 0.092) ** 2 + (hz / 0.063) ** 2)) +
            Math.exp(5.3 * t) * 0.13;
          const cutStone = pigment(
            brush,
            1,
            x * 0.54 + z * 0.27 + randomPhase,
            clamp(0.34 + 0.2 * Math.sin(x * 2.4 - z * 0.78) + 0.21 * turn),
          );
          const scratch = clamp((118 - cutStone) / 61) * (0.2 + 0.8 * shelf);
          const exposed = smooth(
            0.43 + 0.78 * Math.sin(theta + phase + inner * 2.2) + 0.36 * broad,
          );
          const chisel =
            (shelf * 0.83 + crestLine * 0.135 + lamina * 0.06 - darkEdge * 0.32) *
            light *
            worn *
            exposed;
          const basin = clamp(
            0.37 +
              0.19 * core +
              0.1 * Math.sin(a - 0.8) * inner +
              0.18 * broad +
              0.074 * tooth +
              0.44 * chisel * outer -
              soot -
              0.05 * scratch,
          );
          const strata =
            clamp(
              (crestLine * 0.45 + lamina * 0.28) * smooth((light - 0.45) / 0.45) * worn * outer,
            ) *
            (0.27 + 0.73 * core) *
            exposed;
          r = 29 + 59 * basin + 23 * strata;
          g = 47 + 81 * basin + 22 * strata;
          b = 55 + 73 * basin + 20 * strata;
          const fine =
            2.4 * paper +
            5 * fragment +
            7 * hatch +
            (cutStone - 124) * 0.073 * (0.35 + 0.65 * worn);
          r += fine;
          g += fine;
          b += fine;
        } else if (h < 0) {
          // A transverse joint or a shelf will sometimes interrupt the exposed bedrock.
          const panel = pigment(
            brush,
            1,
            along + handed * (1 - t) * (0.105 + 0.048 * Math.cos(winding)) + 0.029 * broad,
            1 - t,
          );
          const joint = pigment(
            brush,
            1,
            x * 0.58 + z * 0.37 + randomPhase,
            0.18 + 0.53 * t + 0.15 * Math.sin(2.6 * x + 1.71 * z),
          );
          const seam = Math.exp(-Math.max(0, t) * 28);
          const v = frac(winding / tau + 0.64);
          const ledgePos = 0.08 + 0.71 * v + 0.1 * Math.sin(2 * winding + p2) + 0.028 * tooth;
          const taper = smooth(v / 0.14) * smooth((1 - v) / 0.23);
          const bed = (t - ledgePos) / (0.088 + 0.11 * taper);
          const shelf = taper * smooth((bed + 0.56) / 0.27) * smooth((1.28 - bed) / 1.04);
          const shadow = taper * Math.exp(-Math.pow((bed + 0.65) / 0.4, 2));
          const upperShade = smooth((t - 0.83) / 0.18);
          const pigmentVal =
            (panel - 119) * 0.24 + (joint - 120) * 0.23 + tooth * 9 + paper * 2 + fragment * 5;
          const value =
            63 +
            45 * t +
            12 * sun +
            pigmentVal +
            45 * shelf -
            17 * shadow -
            22 * seam -
            14 * upperShade;
          r = value - 4 + shelf * 13;
          g = value + 10 + shelf * 3;
          b = value + 13;
        } else {
          const apron = s - (crest + capWidth);
          const strip = pigment(
            brush,
            0,
            x * 0.41 + z * 0.29 + randomPhase,
            0.4 + 0.24 * Math.sin(x * 1.8 - z * 2.1),
          );
          const broken = smooth(0.5 + 0.87 * Math.sin(winding * 2 + 0.65) + 0.35 * broad);
          const fissure = clamp((155 - strip) * 0.024);
          const dust = 0.85 * tooth + 0.8 * broad + 0.3 * fragment;
          // Raised plates feather into lee-side tails. Only a few bright lips run along the apron.
          const tail = Math.max(
            0.02,
            0.052 + 0.023 * Math.sin(winding - 0.2) + 0.025 * Math.sin(3 * a + p2),
          );
          const outer = apron / tail;
          const ink = Math.exp(-h * 11);
          const capShadow = 0.52 * smooth((h - 0.36) / 0.74) + 0.48 * (1 - broken);
          const chip = (strip - 190) * 0.7 - 5 * fissure + 8 * dust + 2 * paper;
          const outerShade = clamp((1 - broken) * 0.34 + 0.2 * (1 - sun));
          r = 164 + 17 * sun + chip * 0.68 - 24 * capShadow - 30 * ink;
          g = 176 + 12 * sun + chip * 0.68 - 24 * capShadow - 29 * ink;
          b = 169 + 8 * sun + chip * 0.68 - 22 * capShadow - 25 * ink;
          const trailDepth = smooth(h / 0.83);
          alpha = 1 - 0.45 * trailDepth * (0.62 + 0.38 * outerShade);
          r = mix(r, 139, outerShade * trailDepth);
          g = mix(g, 151, outerShade * trailDepth);
          b = mix(b, 149, outerShade * trailDepth);
          if (apron > 0) {
            const plate = clamp(outer);
            const fall = smooth(plate);
            const trail = Math.exp(-Math.pow((plate - 0.4) / 0.15, 2)) * broken;
            const mantle = pigment(brush, 2, along + plate * 0.08, 0.1 + 0.68 * plate);
            const rock = 5 * trail + 12 * broad + 0.2 * (mantle - 115);
            r = mix(r, 108 + rock, fall);
            g = mix(g, 125 + rock, fall);
            b = mix(b, 125 + rock, fall);
            alpha *= 1 - smooth((outer + 0.02 + broad * 0.24 + tooth * 0.15) / 0.92);
          }
        }
        if (alpha > 0.002) set(i, r, g, b, alpha * margin);
      }
    }
  }
  // Stones crop out where the sweeping shelf narrows and gather just below the wall.
  const stoneCount = 3 + Math.ceil(size * 2.8);
  for (let n = 0; n < stoneCount; n++) {
    const a = random(root, 2091 + n) * tau;
    const f = (a * directions) / tau,
      k = Math.floor(f);
    const rad = mix(envelope[k % directions], envelope[(k + 1) % directions], f - k);
    const front = Math.sin(a),
      inner = n % 3 === 0;
    const reach = inner
      ? throat + 0.15 * front + 0.075 * Math.cos(a + p2) - 0.009
      : 0.79 + 0.065 * Math.cos(a + phase) + 0.045 * Math.sin(2 * a + phase);
    const x = cx + rad * reach * Math.cos(a),
      y = (cz + rad * reach * Math.sin(a)) * scenePitch;
    const px = Math.round((x - left) * resolution),
      py = Math.round((y - top) * resolution);
    if (
      px < 0 ||
      py < 0 ||
      px >= canvas.width ||
      py >= canvas.height ||
      pixels.data[(py * canvas.width + px) * 4 + 3] < 245
    )
      continue;
    const shade = inner ? 0.72 + 0.12 * random(root, 871 + n) : 0.85 + 0.13 * random(root, 40 + n);
    const w = Math.max(
      7,
      Math.round(resolution * (0.16 + 0.2 * random(root, 733 + n)) * (0.83 + 0.09 * size)),
    );
    const h = Math.max(4, Math.round(w * (0.47 + 0.18 * random(root, 4209 + n))));
    const choice = Math.floor(random(root, 879 + n) * 5),
      flip = random(root, 311 + n) > 0.5;
    for (let j = 0; j < h; j++)
      for (let l = 0; l < w; l++) {
        const tx = px + l - (w >> 1),
          ty = py + j - (h >> 1);
        if (tx < 0 || ty < 0 || tx >= canvas.width || ty >= canvas.height) continue;
        const i = (ty * canvas.width + tx) * 4;
        if (pixels.data[i + 3] < 245) continue;
        const ox = Math.min(50, Math.floor((flip ? 1 - l / w : l / w) * 51));
        const u = (Math.floor((j / h) * 32 + 192) * 256 + choice * 51 + ox) * 4;
        const opacity = brush[u + 3] / 255;
        if (!opacity) continue;
        const lum = (brush[u] * 0.26 + brush[u + 1] * 0.61 + brush[u + 2] * 0.13) * shade;
        pixels.data[i] = mix(pixels.data[i], lum * 0.97, opacity);
        pixels.data[i + 1] = mix(pixels.data[i + 1], lum + 3, opacity);
        pixels.data[i + 2] = mix(pixels.data[i + 2], lum + 1, opacity);
      }
  }
  ctx.putImageData(pixels, 0, 0);
  const origin: Point = [cx, cz];
  function point(angle: number, fraction: number): Point {
    const scaled = (((angle + tau) % tau) * directions) / tau,
      index = Math.floor(scaled);
    const radius =
      mix(envelope[index % directions], envelope[(index + 1) % directions], scaled - index) *
      fraction;
    return [cx + Math.cos(angle) * radius, cz + Math.sin(angle) * radius];
  }
  return {
    canvas,
    left,
    top,
    width: canvas.width / resolution,
    height: canvas.height / resolution,
    center: origin,
    point,
  };
}

export async function makeWells(world: WindSurvey) {
  const brush = await loadBrush();
  const basins = world.windWells.map(({ cells }) =>
    paintWell(
      [...cells].sort((a, b) => a.q - b.q || a.r - b.r),
      brush,
    ),
  );
  if (world.encounterGeometry) {
    world.encounterGeometry.windWells = new Map(
      world.windWells.flatMap(({ cells }, i) =>
        cells.map((cell) => [cell.key, { center: basins[i].center, point: basins[i].point }]),
      ),
    );
  }
  return {
    drawGround(ctx: CanvasRenderingContext2D, _scale: number) {
      const m = ctx.getTransform();
      for (const b of basins) {
        if (
          (b.left + b.width) * m.a + m.e < 0 ||
          b.left * m.a + m.e > ctx.canvas.width ||
          (b.top + b.height) * m.d + m.f < 0 ||
          b.top * m.d + m.f > ctx.canvas.height
        )
          continue;
        ctx.drawImage(b.canvas, b.left, b.top, b.width, b.height);
      }
    },
  };
}
