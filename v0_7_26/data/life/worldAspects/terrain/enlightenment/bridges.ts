import type { Crossing } from './islands';
import { drawPlates, plate, type Plate, register } from './detail';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import weatheredUrl from '../../../../../assets/worldShaping/terrain/islands/bridge-art/weathered-span.webp';
import fracturedUrl from '../../../../../assets/worldShaping/terrain/islands/bridge-art/fractured-span.webp';
import { scenePitch } from '../../../../../util/worldSceneSite';

const clamp = (x: number) => Math.max(0, Math.min(1, x));

const fade = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

const mix = (a, b, f: number) => a + (b - a) * f;

const sections = [
  {
    url: weatheredUrl,
    lip: [
      [0, 143],
      [94, 122],
      [157, 113],
      [243, 108],
      [311, 99],
      [453, 99],
      [610, 86],
      [660, 80],
      [770, 75],
      [875, 76],
      [970, 76],
      [1065, 87],
      [1213, 96],
      [1302, 105],
      [1435, 131],
      [1583, 158],
    ],
  },
  {
    url: fracturedUrl,
    lip: [
      [0, 112],
      [47, 121],
      [92, 128],
      [163, 113],
      [223, 97],
      [318, 91],
      [353, 83],
      [427, 74],
      [490, 63],
      [515, 92],
      [628, 53],
      [656, 51],
      [711, 65],
      [735, 83],
      [791, 92],
      [881, 91],
      [918, 73],
      [973, 91],
      [1059, 83],
      [1132, 88],
      [1213, 60],
      [1240, 47],
      [1301, 91],
      [1394, 110],
      [1438, 98],
      [1524, 119],
      [1583, 122],
    ],
  },
];

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// The pale walked rock and the vertical stone wall share this measured crease
// in each painting. They rotate in different planes when the crossing turns.
let crossingArt;

async function loadStone({ url, lip }) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const { width: w, height: h } = image,
    ctx = terrainContext(canvas(w, h), { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  const rgba = ctx.getImageData(0, 0, w, h).data,
    rows: { back: number; edge: number; foot: number; centre: number }[] = [];
  let mark = 0;
  for (let x = 0; x < w; x++) {
    let back = 0,
      foot = h - 1;
    while (back < h && rgba[(back * w + x) * 4 + 3] < 100) back++;
    while (foot > back && rgba[(foot * w + x) * 4 + 3] < 100) foot--;
    while (mark < lip.length - 2 && x > lip[mark + 1][0]) mark++;
    const [a, b] = [lip[mark], lip[mark + 1]];
    const edge = mix(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
    rows.push({ back, edge, foot, centre: (back + edge) * 0.5 });
  }
  return { w, h, rgba, rows };
}

function polygon(points) {
  const path = new Path2D();
  path.moveTo(points[0].x, points[0].y);
  for (const p of points.slice(1)) path.lineTo(p.x, p.y);
  path.closePath();
  return path;
}

// Distance into the solid bank, in world units. This is also used where the
// shoreline meets a span diagonally, so the exposed threshold follows that bank.
function landDistance(air, w: number, h: number, density: number) {
  const result = new Float32Array(w * h);
  for (let i = 0; i < result.length; i++) result[i] = air[4 * i + 3] > 127 ? 0 : 1e4;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (x) result[i] = Math.min(result[i], result[i - 1] + 1);
      if (y) result[i] = Math.min(result[i], result[i - w] + 1);
      if (x && y) result[i] = Math.min(result[i], result[i - 1 - w] + 1.414);
      if (y && x < w - 1) result[i] = Math.min(result[i], result[i + 1 - w] + 1.414);
    }
  for (let y = h - 1; y >= 0; y--)
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      if (x < w - 1) result[i] = Math.min(result[i], result[i + 1] + 1);
      if (y < h - 1) result[i] = Math.min(result[i], result[i + w] + 1);
      if (x < w - 1 && y < h - 1) result[i] = Math.min(result[i], result[i + 1 + w] + 1.414);
      if (x && y < h - 1) result[i] = Math.min(result[i], result[i - 1 + w] + 1.414);
    }
  for (let i = 0; i < result.length; i++) result[i] /= density;
  return result;
}

function makeSpan(crossing, index: number, stone, skyPath, plates, densityLimit = 930) {
  let [a, b] = [crossing.shoreA, crossing.shoreB];
  if (a[0] > b[0]) [a, b] = [b, a];
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    length = Math.hypot(dx, dy / scenePitch);
  const ux = dx / length,
    uy = dy / (scenePitch * length);
  const leftInk = 176 + (index % 3) * 38,
    rightInk = stone.w - 173 - (index % 2) * 47;
  const natural = length / (rightInk - leftInk),
    beam = Math.min(2.16, length) / (rightInk - leftInk);
  const density = Math.min(densityLimit, 1.06 / natural);
  const back: ReturnType<typeof project>[] = [],
    lip: ReturnType<typeof project>[] = [],
    foot: ReturnType<typeof project>[] = [],
    pathBack: ReturnType<typeof project>[] = [],
    pathLip: ReturnType<typeof project>[] = [];
  function project(x: number, y: number, face) {
    const t = (x - leftInk) / (rightInk - leftInk),
      r = stone.rows[x];
    const centre = mix(stone.rows[leftInk].centre, stone.rows[rightInk].centre, t);
    const height = (r.centre - centre) * beam;
    const along = ((face ? r.edge - r.centre : y - r.centre) * beam) / scenePitch;
    return {
      x: a[0] + dx * t - uy * along,
      y: a[1] + dy * t + ux * scenePitch * along + height + (face ? (y - r.edge) * beam : 0),
      u: x,
      v: y,
    };
  }
  for (let x = 0; ; x = Math.min(x + 3, stone.w - 1)) {
    const r = stone.rows[x],
      rear = project(x, Math.max(0, r.back - 2), false),
      ridge = project(x, r.edge, false);
    back.push(rear);
    lip.push(ridge);
    foot.push(project(x, Math.min(stone.h - 1, r.foot + 2), true));
    if (x >= leftInk - 0.035 / natural && x <= rightInk + 0.035 / natural) {
      pathBack.push(rear);
      pathLip.push(ridge);
    }
    if (x === stone.w - 1) break;
  }
  const crown = polygon([...pathBack, ...pathLip.reverse()]);
  const vertices = [...back, ...lip, ...foot];
  const x0 = Math.min(...vertices.map((p) => p.x)) - 0.005,
    y0 = Math.min(...vertices.map((p) => p.y)) - 0.005;
  const w = Math.ceil((Math.max(...vertices.map((p) => p.x)) - x0 + 0.005) * density);
  const h = Math.ceil((Math.max(...vertices.map((p) => p.y)) - y0 + 0.005) * density);
  const rock = canvas(w, h),
    paint = terrainContext(rock),
    pixels = paint.createImageData(w, h);
  const mask = terrainContext(canvas(w, h), { willReadFrequently: true });
  mask.setTransform(density, 0, 0, density, -x0 * density, -y0 * density);
  mask.fill(skyPath, 'evenodd');
  const air = mask.getImageData(0, 0, w, h).data;
  const distance = landDistance(air, w, h, density);
  const ground = terrainContext(canvas(w, h), { willReadFrequently: true });
  ground.setTransform(density, 0, 0, density, -x0 * density, -y0 * density);
  ground.filter = 'blur(' + 0.024 * density + 'px)';
  for (const plate of plates) {
    if (
      plate.x < x0 + w / density &&
      plate.x + plate.width > x0 &&
      plate.y < y0 + h / density &&
      plate.y + plate.height > y0
    )
      ground.drawImage(plate.paper, plate.x, plate.y, plate.width, plate.height);
  }
  const under = ground.getImageData(0, 0, w, h).data;
  const toScreen = (p) => ({ ...p, x: (p.x - x0) * density, y: (p.y - y0) * density });
  function triangle(p, q, r, face) {
    const ax = q.x - p.x,
      ay = q.y - p.y,
      bx = r.x - p.x,
      by = r.y - p.y,
      det = ax * by - ay * bx;
    if (Math.abs(det) < 0.0001) return;
    const xmin = Math.max(0, Math.floor(Math.min(p.x, q.x, r.x))),
      xmax = Math.min(w - 1, Math.ceil(Math.max(p.x, q.x, r.x)));
    const ymin = Math.max(0, Math.floor(Math.min(p.y, q.y, r.y))),
      ymax = Math.min(h - 1, Math.ceil(Math.max(p.y, q.y, r.y)));
    for (let y = ymin; y <= ymax; y++)
      for (let x = xmin; x <= xmax; x++) {
        const px = x + 0.5 - p.x,
          py = y + 0.5 - p.y,
          s = (px * by - py * bx) / det,
          t = (ax * py - ay * px) / det;
        if (s < -0.00001 || t < -0.00001 || s + t > 1.00001) continue;
        const u = p.u + s * (q.u - p.u) + t * (r.u - p.u),
          v = p.v + s * (q.v - p.v) + t * (r.v - p.v);
        const sx = Math.floor(u),
          sy = Math.floor(v);
        if (sx < 0 || sy < 0 || sx >= stone.w - 1 || sy >= stone.h - 1) continue;
        const loc = (y * w + x) * 4,
          a = (sy * stone.w + sx) * 4,
          b = a + 4,
          c = a + stone.w * 4,
          d = c + 4,
          fu = u - sx,
          fv = v - sy;
        const ink = stone.rgba;
        const blend = (k: number) =>
          mix(mix(ink[a + k], ink[b + k], fu), mix(ink[c + k], ink[d + k], fu), fv);
        const open = air[loc + 3] / 255,
          adjacent = under[loc + 3] / 255;
        const inside = Math.min(u - leftInk, rightInk - u) * natural;
        const footJoin = fade((inside + 0.123 + 0.019 * Math.sin(v * 0.057 + index)) / 0.093);
        let cover = open * (1 - adjacent * (1 - footJoin)),
          dryEdge = 0;
        if (!face) {
          const row = stone.rows[sx],
            across = clamp((v - row.back) / Math.max(1, row.edge - row.back));
          const phase = index * 0.83 + (u < (leftInk + rightInk) / 2 ? 0 : 2.5);
          const fork = across * (1 - across);
          // A few bedding planes run out into the meadow. Stop them on the
          // actual pigment and let the grass show through the thinner chips.
          const grain = clamp((217 - blend(1)) / 59);
          const depth =
            0.03 +
            fork *
              (0.28 + 0.11 * Math.sin(phase + across * 8) + 0.055 * Math.sin(across * 19 - phase)) +
            0.01 * grain;
          const contact = depth - distance[y * w + x];
          const reach = fade((inside + 0.26) / 0.055);
          cover = Math.max(open, fade(contact / 0.011) * reach);
          dryEdge = (1 - open) * fade((0.032 - contact) / 0.028) * 0.1;
        }
        const alpha = blend(3) * cover;
        if (alpha < 2) continue;
        pixels.data[loc] = blend(0) * (1 - dryEdge);
        pixels.data[loc + 1] = blend(1) * (1 - dryEdge);
        pixels.data[loc + 2] = blend(2) * (1 - dryEdge);
        pixels.data[loc + 3] = alpha;
      }
  }
  const rows = [back, lip, foot].map((row) => row.map(toScreen));
  for (const row of [1, 0]) {
    const rear = rows[row],
      near = rows[row + 1];
    for (let i = 1; i < rear.length; i++) {
      triangle(rear[i - 1], rear[i], near[i], row === 1);
      triangle(rear[i - 1], near[i], near[i - 1], row === 1);
    }
  }
  paint.putImageData(pixels, 0, 0);
  return { crown, rock, x: x0, y: y0, width: w / density, height: h / density };
}

export async function makeBridges(crossings: Crossing[], skyPath: Path2D, plates: Plate[] = []) {
  const art = await (crossingArt ??= Promise.all(sections.map(loadStone)));
  const spans = crossings.map((edge, i) =>
    plate(makeSpan, edge, edge.number ?? i, art[(edge.number ?? i) % 2], skyPath, plates),
  );
  const crowns = new Map(crossings.map((edge, i) => [edge, spans[i].crown]));
  function drawBridges(ctx: CanvasRenderingContext2D) {
    drawPlates(ctx, spans);
  }
  register(drawBridges, spans);
  return { drawBridges, crossingPath: (edge: Crossing) => crowns.get(edge) };
}
