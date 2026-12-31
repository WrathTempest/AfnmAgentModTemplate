import originalBounds from '../../../../../assets/worldShaping/terrain/water/land-bounds.json';
import { scenePitch } from '../../../../../util/worldSceneSite';

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

const smooth = (x: number) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};

const mix = (a, b, t: number) => a + (b - a) * t;

// Shore distance and velocity follow the same packing convention as the
// Heartland survey. Only colour and mark coordinates refer to painted art.
// Native-scale grain, slopes, shadows and glints run in actual world space.
export function makeSurveyFields({
  w,
  h,
  left,
  top,
  density,
  rows,
  sourceRows,
  sourceLake,
  flow,
  distance,
  station,
  cross,
  poolField,
}) {
  const bankLine = new Uint8Array(w * h);
  const shore = new Uint8Array(w * h * 4),
    velocity = new Uint8Array(w * h * 4),
    paintCoordinates = new Uint8Array(w * h * 4);
  const [x0, z0, x1, z1] = originalBounds,
    sourceLength = sourceRows.at(-1)[0];
  const [lx, lz, rx, rz] = sourceLake.box;
  const poolX = mix(lx, rx, 0.48),
    poolZ = mix(lz, rz, 0.53);
  const texelsPerUnit = 105,
    lookup: { tx: number; tz: number; bed: number[] }[] = [];
  const offset = Math.max(0, sourceLength - 0.64 - flow.length) * (0.21 + 0.54 * flow.seed);
  // Mortise the source painting to the centre and both banks. Spacing
  // down the river stays at the source artwork's world scale.
  let r = 0,
    match = 0;
  for (let k = 0; k <= Math.ceil((flow.length + 0.66) * texelsPerUnit); k++) {
    const s = k / texelsPerUnit,
      ref = clamp(offset + s, 0.12, sourceLength - 0.12);
    while (r + 1 < rows.length - 1 && rows[r + 1][0] < s) r++;
    while (match + 1 < sourceRows.length - 1 && sourceRows[match + 1][0] < ref) match++;
    const a = rows[r],
      b = rows[r + 1],
      ds = Math.hypot(b[1] - a[1], b[2] - a[2]) || 1;
    const p = sourceRows[match],
      q = sourceRows[match + 1];
    const t = clamp((ref - p[0]) / (q[0] - p[0] || 1));
    const bed = p.map((v, j) => mix(v, q[j], t));
    lookup.push({ tx: (b[1] - a[1]) / ds, tz: (b[2] - a[2]) / ds, bed });
  }
  for (let i = 0; i < w * h; i++) {
    const river = distance[i],
      pool = poolField[i];
    if (Math.min(river, pool) > 0.145) continue;
    const blend = clamp(0.5 + (0.5 * (river - pool)) / 0.12);
    const d = -(mix(river, pool, blend) - 0.12 * blend * (1 - blend));
    const k = i * 4;
    shore[k] = Math.round(255 * clamp((d + 0.1) / 0.24));
    // Register the ink at the final shader waterline, including its small
    // slanting changes in the bank. The base of the drawing enters the wet ink.
    const x = left + ((i % w) + 0.5) / density,
      y = top + (Math.floor(i / w) + 0.5) / density;
    const grain = (scale: number) =>
      0.5 +
      0.24 * Math.sin((x * 2.3 + y * 1.9) * scale) +
      0.16 * Math.cos((x * 1.7 - y * 2.5) * scale) +
      0.1 * Math.sin((x * 3.8 - y * 0.7) * scale);
    const head = grain(1.22),
      ledge = Math.abs(((2 * (((x * 2.1 - y * 1.6 + 0.29 * Math.sin(y * 5)) % 1) + 1)) % 2) - 1);
    const drawn =
      d +
      (head - 0.5) * 0.036 +
      (grain(3.7) - 0.5) * 0.027 +
      (grain(12.5) - 0.5) * 0.01 +
      (ledge - 0.5) * (0.008 + 0.014 * head);
    bankLine[i] = Math.round(255 * clamp((drawn - 0.005 + 0.1) / 0.24));
    shore[k + 1] = Math.round(255 * clamp(d / 0.9));
    shore[k + 2] = Math.round(255 * blend);
    shore[k + 3] = 255;
    const { tx, tz, bed } = lookup[Math.round(station[i] * texelsPerUnit)];
    const side = clamp(cross[i], -1, 1);
    const speed = 0.52 * (1 - 0.55 * smooth((Math.abs(side) - 0.2) / 0.8)) * (1 - blend);
    velocity[k] = Math.round(128 + 126 * tx * speed);
    velocity[k + 1] = Math.round(128 + 126 * tz * speed);
    velocity[k + 3] = 255;
    const bank = side > 0 ? 3 : 5;
    const sourceX = mix(bed[1], bed[bank], Math.abs(side) * 0.89);
    const sourceZ = mix(bed[2], bed[bank + 1], Math.abs(side) * 0.89);
    const u = Math.round(65535 * clamp((sourceX - x0) / (x1 - x0)));
    const v = Math.round(65535 * clamp((sourceZ - z0) / (z1 - z0)));
    paintCoordinates[k] = u >> 8;
    paintCoordinates[k + 1] = u & 255;
    paintCoordinates[k + 2] = v >> 8;
    paintCoordinates[k + 3] = v & 255;
  }
  return {
    width: w,
    height: h,
    bankLine,
    basinOffset: [poolX - flow.bank.p.x, (poolZ - flow.bank.p.y) * scenePitch],
    rect: [left, top, w / density, h / density],
    shore,
    velocity,
    paintCoordinates,
  };
}
