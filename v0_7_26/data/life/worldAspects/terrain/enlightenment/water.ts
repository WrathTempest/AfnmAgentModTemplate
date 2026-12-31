import type { IslandCell, islandSurvey } from './layout';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import paintSurvey from '../../../../../assets/worldShaping/terrain/water/water-shapes.json';
import { registerBanks } from './riverbanks';
import { makeSurveyFields } from './surveyFields';
import { shorelineAt } from './islands';
import { fromPlane, offsets, random } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { prepareFallingWater } from './waterfall';
import fallPigmentUrl from '../../../../../assets/worldShaping/terrain/islands/falling-water-pigment.webp';

interface WaterPoint {
  x: number;
  y: number;
}
interface Station extends WaterPoint {
  s: number;
  w: number;
}
interface FallingWater {
  (ctx: CanvasRenderingContext2D, seconds: number, tops: Path2D): void;
  prepare(tops: Path2D): Promise<void>;
}
const tau = 2 * Math.PI;

const density = 94;

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

const mix = (a, b, t: number) => a + (b - a) * t;

const smooth = (t: number) => ((t = clamp(t)), t * t * (3 - 2 * t));

const point = (x: number, y: number) => ({ x, y });

const plane = (c) => point(c.xy[0], c.xy[1] / scenePitch);

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

async function loadPaint(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const ctx = terrainContext(canvas(image.width, image.height), { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  return ctx.getImageData(0, 0, image.width, image.height).data;
}

function cat(a: number, b: number, c: number, d, t: number) {
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * b - a - 3 * c + d)));
}

function survey(stream, lakes) {
  const source = stream[0],
    outlet = stream.at(-1),
    side = stream.outletSide ?? outlet.near.findIndex((c) => c?.terrain === 'skyChasm');
  if (side < 0) return;
  const seed = random(source, 3241),
    phase = seed * tau;
  const edge = (u: number) => {
    const [x, y] = shorelineAt(outlet, side, u);
    return point(x, y);
  };
  const lip = edge(0.5),
    last = point(lip.x, lip.y / scenePitch);
  const spring = plane(source),
    next = stream[1] ? plane(stream[1]) : last;
  const reach = Math.max(0.001, dist(spring, next));
  const poolCells = [...new Set([source, ...(stream.pond ?? [])])];
  const lakeStart = stream.headwater === 'lake' || stream.headwater === 'tarn';
  const first = lakeStart
    ? poolCells.reduce(
        (p, c) =>
          point(p.x + c.xy[0] / poolCells.length, p.y + c.xy[1] / scenePitch / poolCells.length),
        point(0, 0),
      )
    : point(
        spring.x - ((next.x - spring.x) * 0.25) / reach,
        spring.y - ((next.y - spring.y) * 0.25) / reach,
      );
  let controls = [first];
  for (const [i, cell] of stream.entries()) {
    const p = plane(cell);
    if (i && cell !== outlet) {
      p.x += (random(cell, 228) - 0.5) * 0.37;
      p.y += (random(cell, 229) - 0.5) * 0.47;
    }
    controls.push(p);
  }
  controls.push(last);
  // Round the navigated course before interpolating it. Passing directly
  // through the last hex centre creates a hooked elbow at the cliff lip.
  const rounded = [controls[0]];
  for (let i = 1; i < controls.length - 1; i++) {
    const prev = controls[i - 1],
      p = controls[i],
      next = controls[i + 1];
    rounded.push(
      point(mix(p.x, prev.x, 0.32), mix(p.y, prev.y, 0.32)),
      point(mix(p.x, next.x, 0.32), mix(p.y, next.y, 0.32)),
    );
  }
  rounded.push(last);
  controls = rounded;
  const stations: Station[] = [];
  let length = 0;
  for (let i = 0; i < controls.length - 1; i++) {
    const a = controls[Math.max(0, i - 1)],
      b = controls[i],
      c = controls[i + 1],
      d = controls[Math.min(controls.length - 1, i + 2)];
    const steps = Math.max(2, Math.ceil(dist(b, c) * 25));
    for (let j = i ? 1 : 0; j <= steps; j++) {
      const t = j / steps,
        p = point(cat(a.x, b.x, c.x, d.x, t), cat(a.y, b.y, c.y, d.y, t));
      if (stations.length) length += dist(stations.at(-1), p);
      stations.push({ ...p, s: length, w: 0 });
    }
  }
  const fallWidth = 0.17 + seed * 0.083;
  for (const p of stations) {
    const s = p.s;
    p.w = mix(
      0.119 + 0.031 * seed + 0.03 * Math.sin(3 * s + phase) + 0.019 * Math.cos(5.2 * s + phase),
      fallWidth,
      smooth(1 - (length - s) / 0.85),
    );
    p.w *= 0.67 + 0.33 * smooth(s / 0.32);
  }
  const pools = poolCells.map((c) => {
    const p = plane(c),
      k = random(c, 324);
    return {
      ...p,
      phase: tau * k,
      rx: poolCells.length > 1 ? 0.68 + k * 0.15 : 0.48 + k * 0.2,
      ry: poolCells.length > 1 ? 0.68 + k * 0.12 : 0.46 + k * 0.17,
    };
  });
  const basinScale = stream.headwater === 'spring' ? 0.29 : stream.headwater === 'rill' ? 0.14 : 1;
  const lake = lakes[stream.headwater === 'tarn' ? 2 : 1];
  const bank = makeTarn(poolCells, phase, basinScale, lake);
  if (basinScale < 1) pools.length = 0;
  return {
    stream,
    poolCells,
    stations,
    pools,
    bank,
    seed,
    phase,
    lip,
    edge,
    fallWidth,
    length,
    side,
  };
}

// Fit a single continuous basin inside its group of water cells. The far
// bank and its coves follow the union, with headroom on every dry edge.
function makeTarn(cells, phase: number, scale: number, lake) {
  const ids = new Set(cells.map((c) => c.key)),
    p = cells.reduce(
      (t, c) => point(t.x + c.xy[0] / cells.length, t.y + c.xy[1] / scenePitch / cells.length),
      point(0, 0),
    );
  if (!ids.has(fromPlane(p.x, p.y))) {
    p.x = cells[0].xy[0];
    p.y = cells[0].xy[1] / scenePitch;
  }
  const count = 192,
    radii: number[] = [],
    limits: number[] = [];
  const positions = cells.map(plane);
  let xx = 0,
    xy = 0,
    yy = 0;
  for (const q of positions) {
    const x = q.x - p.x,
      y = q.y - p.y;
    xx += x * x;
    xy += x * y;
    yy += y * y;
  }
  const angle =
    Math.abs(xx - yy) + Math.abs(xy) > 0.05 ? 0.5 * Math.atan2(2 * xy, xx - yy) : phase + 0.44;
  const shape = cells.length > 1 ? 1.45 : 1.19;
  const sample = terrainContext(canvas(1, 1)),
    original = new Path2D(lake.path);
  const [left, top, right, bottom] = lake.box,
    rx = (right - left) / 2,
    ry = (bottom - top) / 2;
  let ox = left + rx,
    oy = top + ry;
  if (!sample.isPointInPath(original, ox, oy)) {
    const candidates: { x: number; y: number; d: number }[] = [];
    for (let j = 2; j < 8; j++)
      for (let i = 2; i < 8; i++) {
        const x = left + rx * i * 0.2,
          y = top + ry * j * 0.2;
        if (sample.isPointInPath(original, x, y))
          candidates.push({ x, y, d: Math.hypot(i - 5, j - 5) });
      }
    if (candidates.length) {
      const inner = candidates.sort((a, b) => a.d - b.d)[0];
      ox = inner.x;
      oy = inner.y;
    }
  }
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count,
      dx = Math.cos(a),
      dy = Math.sin(a);
    let lo = 0,
      hi = 0.1;
    while (hi < 7 && ids.has(fromPlane(p.x + dx * hi, p.y + dy * hi))) {
      lo = hi;
      hi += 0.1;
    }
    for (let j = 0; j < 7; j++) {
      const m = (lo + hi) / 2;
      if (ids.has(fromPlane(p.x + dx * m, p.y + dy * m))) lo = m;
      else hi = m;
    }
    // Borrow the irregular coves of a surveyed Heartland lake, scaled to
    // this basin's own catchment and bounded by the island's water cells.
    const ca = Math.cos(a + phase),
      sa = Math.sin(a + phase);
    let inner = 0,
      outer = 0.075;
    while (
      outer < 2.6 &&
      sample.isPointInPath(original, ox + rx * outer * ca, oy + ry * outer * sa)
    ) {
      inner = outer;
      outer += 0.075;
    }
    for (let k = 0; k < 6; k++) {
      const m = (inner + outer) / 2;
      if (sample.isPointInPath(original, ox + rx * m * ca, oy + ry * m * sa)) inner = m;
      else outer = m;
    }
    const oval = 1 / Math.hypot(Math.cos(a - angle) / shape, Math.sin(a - angle) * shape);
    limits.push(lo * 0.9);
    radii.push(
      oval *
        clamp(
          0.65 + 0.38 * inner + 0.075 * Math.sin(a * 3 + phase) + 0.039 * Math.cos(5 * a - phase),
          0.57,
          1.31,
        ),
    );
  }
  // Apply a common fit so the shoreline keeps its own shape rather than
  // touching the same six corners as the tile footprint.
  const fit = Math.min(...radii.map((r: number, i) => limits[i] / r)) * scale;
  const smoothR = radii.map(
    (r, i) =>
      (fit *
        [1, 2, 3, 4, 3, 2, 1].reduce(
          (sum, w: number, j) => sum + w * radii[(i + (j - 3) * 2 + count) % count],
          0,
        )) /
      16,
  );
  const reach = Math.max(...smoothR);
  return {
    p,
    reach,
    sdf(x: number, y: number) {
      const dx = x - p.x,
        dy = y - p.y,
        a = ((Math.atan2(dy, dx) / tau + 1) % 1) * count,
        i = Math.floor(a);
      return Math.hypot(dx, dy) - mix(smoothR[i], smoothR[(i + 1) % count], a - i);
    },
  };
}

function surfaceSheet(flow, sourceRows, sourceLake) {
  const { poolCells, stream, stations, bank, seed, length } = flow;
  const cells = [...new Set([...stream, ...poolCells])];
  const left = Math.min(...cells.map((c) => c.xy[0])) - 1.05,
    top = Math.min(...cells.map((c) => c.xy[1])) - 0.72;
  const right = Math.max(...cells.map((c) => c.xy[0])) + 1.05,
    bottom = Math.max(...cells.map((c) => c.xy[1])) + 0.72;
  const w = Math.ceil((right - left) * density),
    h = Math.ceil((bottom - top) * density);
  const distance = new Float32Array(w * h).fill(4),
    station = new Float32Array(w * h),
    cross = new Float32Array(w * h);
  const poolField = new Float32Array(w * h).fill(4);
  function box(ax, ay: number, bx, by: number, visit) {
    const x0 = Math.max(0, Math.floor((ax - left) * density)),
      x1 = Math.min(w - 1, Math.ceil((bx - left) * density));
    const y0 = Math.max(0, Math.floor((ay * scenePitch - top) * density)),
      y1 = Math.min(h - 1, Math.ceil((by * scenePitch - top) * density));
    for (let row = y0; row <= y1; row++) {
      const y = ((row + 0.5) / density + top) / scenePitch;
      for (let col = x0; col <= x1; col++) visit(col + row * w, (col + 0.5) / density + left, y);
    }
  }
  function capsule(a, b, r: number, visit) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      ll = dx * dx + dy * dy;
    box(
      Math.min(a.x, b.x) - r,
      Math.min(a.y, b.y) - r,
      Math.max(a.x, b.x) + r,
      Math.max(a.y, b.y) + r,
      (idx, x, y) => {
        const t = clamp(((x - a.x) * dx + (y - a.y) * dy) / (ll || 1));
        const px = x - a.x - t * dx,
          py = y - a.y - t * dy,
          dist = Math.hypot(px, py);
        visit(idx, t, dist, Math.sign(dx * py - dy * px));
      },
    );
  }
  // Extend the surveyed bed through the rim before clipping the surface.
  // A capsule ending on an oblique shore puts a rounded cap in one bank.
  const lip = stations.at(-1),
    upstream = stations.findLast((p) => p.s < length - 0.25) ?? stations[0];
  const dx = lip.x - upstream.x,
    dy = lip.y - upstream.y,
    run = dist(lip, upstream) || 1;
  const channel = [
    ...stations,
    { x: lip.x + (dx / run) * 0.65, y: lip.y + (dy / run) * 0.65, s: length + 0.65, w: lip.w },
  ];
  for (let i = 1; i < channel.length; i++) {
    const a = channel[i - 1],
      b = channel[i];
    capsule(a, b, Math.max(a.w, b.w) + 0.15, (idx, t, d: number, side: number) => {
      const width = mix(a.w, b.w, t),
        delta = d - width;
      if (delta >= distance[idx]) return;
      distance[idx] = delta;
      station[idx] = mix(a.s, b.s, t);
      cross[idx] = (side * d) / width;
    });
  }
  const reach = bank.reach + 0.15;
  box(bank.p.x - reach, bank.p.y - reach, bank.p.x + reach, bank.p.y + reach, (i, x, y) => {
    poolField[i] = bank.sdf(x, y);
  });
  const footprint = new Path2D();
  for (const c of cells) {
    for (const [i, [x, z]] of offsets.entries()) {
      if (i) footprint.lineTo(c.xy[0] + x, c.xy[1] + z * scenePitch);
      else footprint.moveTo(c.xy[0] + x, c.xy[1] + z * scenePitch);
    }
    footprint.closePath();
  }
  const approach = stations.findLast((p) => p.s < length - 0.7) ?? stations[0];
  const margin = flow.fallWidth + 0.11;
  const lateral = point((-dy / run) * margin, (dx / run) * margin);
  // The painted coast can sit beyond the final hex side. Include only the
  // surveyed mouth and the short bank leading into it in that extension.
  footprint.moveTo(approach.x - lateral.x, (approach.y - lateral.y) * scenePitch);
  footprint.lineTo(channel.at(-1).x - lateral.x, (channel.at(-1).y - lateral.y) * scenePitch);
  footprint.lineTo(channel.at(-1).x + lateral.x, (channel.at(-1).y + lateral.y) * scenePitch);
  footprint.lineTo(approach.x + lateral.x, (approach.y + lateral.y) * scenePitch);
  footprint.closePath();
  const rows = channel.map((p, i) => {
    const a = channel[Math.max(0, i - 1)],
      b = channel[Math.min(channel.length - 1, i + 1)];
    const length = dist(a, b) || 1,
      nx = (a.y - b.y) / length,
      nz = (b.x - a.x) / length;
    return [p.s, p.x, p.y, p.x + nx * p.w, p.y + nz * p.w, p.x - nx * p.w, p.y - nz * p.w];
  });
  const field = makeSurveyFields({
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
  });
  // Measure both wet banks on the same curve used to paint the island top.
  // This preserves the extra span of a channel meeting the coast obliquely.
  function wet(u: number) {
    const p = flow.edge(u);
    const x = clamp((p.x - left) * density - 0.5, 0, w - 1),
      y = clamp((p.y - top) * density - 0.5, 0, h - 1);
    const ix = Math.floor(x),
      iy = Math.floor(y),
      jx = Math.min(w - 1, ix + 1),
      jy = Math.min(h - 1, iy + 1);
    const bank = field.bankLine;
    const d = mix(
      mix(bank[iy * w + ix], bank[iy * w + jx], x - ix),
      mix(bank[jy * w + ix], bank[jy * w + jx], x - ix),
      y - iy,
    );
    return d >= (255 * 0.1) / 0.24;
  }
  function limit(end) {
    if (wet(end)) return end;
    let inside = 0.5,
      outside = end;
    for (let i = 0; i < 15; i++) {
      const mid = (inside + outside) * 0.5;
      if (wet(mid)) inside = mid;
      else outside = mid;
    }
    return (inside + outside) * 0.5;
  }
  const a = limit(0),
    b = limit(1),
    sign = flow.edge(a).x <= flow.edge(b).x;
  const rim = (u: number) => flow.edge(mix(sign ? a : b, sign ? b : a, (u + 1) * 0.5));
  return { footprint, rim, rows, field, drawBank: registerBanks(field, seed, rim(-1), rim(1)) };
}

// Where a pre-existing Heartland ribbon reaches the new sky, intersect its
// two surveyed banks with the exact painted shore. One lip can cross the
// corner between two neighboring coastal hexes.
function nativeOutlets(world) {
  const coast: { cell: IslandCell; side: number }[] = [];
  for (const cell of world.cells) {
    if (cell.terrain !== 'river' || cell.biome === 'enlightenment') continue;
    for (const side of [0, 1, 2])
      if (cell.near[side]?.terrain === 'skyChasm') coast.push({ cell, side });
  }
  const out: { rim: (u: number) => WaterPoint; rows: number[][]; seed: number }[] = [];
  for (const ribbon of world.waterSurvey.ribbons) {
    const tail = ribbon.at(-1);
    const nearby = coast.filter(
      ({ cell }) => Math.hypot(cell.xy[0] - tail[1], cell.xy[1] / scenePitch - tail[2]) < 4.5,
    );
    if (!nearby.length) continue;
    const rows = ribbon.slice(-85),
      path = [
        ...rows.map((r) => point(r[3], r[4] * scenePitch)),
        ...rows.map((r) => point(r[5], r[6] * scenePitch)).reverse(),
      ];
    function wet(p) {
      let inside = false;
      for (let i = 0, j = path.length - 1; i < path.length; j = i++) {
        const a = path[i],
          b = path[j];
        if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x)
          inside = !inside;
      }
      return inside;
    }
    const parts: { samples: WaterPoint[]; cell: IslandCell; side: number }[] = [];
    for (const { cell, side } of nearby) {
      const edge = (t: number) => {
        const [x, y] = shorelineAt(cell, side, t);
        return point(x, y);
      };
      const samples: WaterPoint[] = [];
      let prev = edge(0),
        inWater = wet(prev);
      if (inWater) samples.push(prev);
      for (let i = 1; i <= 48; i++) {
        const p = edge(i / 48),
          w = wet(p);
        if (inWater !== w) {
          let lo = (i - 1) / 48,
            hi = i / 48;
          for (let j = 0; j < 12; j++) {
            const mid = (lo + hi) / 2;
            if (wet(edge(mid)) === inWater) lo = mid;
            else hi = mid;
          }
          samples.push(edge((lo + hi) / 2));
        }
        if (w) samples.push(p);
        prev = p;
        inWater = w;
      }
      if (samples.length > 1) parts.push({ samples, cell, side });
    }
    if (!parts.length) continue;
    let stitched = parts.flatMap((p) => p.samples).sort((a, b) => a.x - b.x);
    stitched = stitched.filter((p, i) => !i || dist(p, stitched[i - 1]) > 0.002);
    if (stitched.length < 2) continue;
    const lengths = [0];
    for (let i = 1; i < stitched.length; i++)
      lengths.push(lengths[i - 1] + dist(stitched[i - 1], stitched[i]));
    const length = lengths[lengths.length - 1],
      cell = parts[0].cell,
      seed = random(cell, 743);
    const rim = (u: number) => {
      const s = clamp(0.5 + 0.5 * u) * length;
      let j = 1;
      while (j < lengths.length - 1 && lengths[j] < s) j++;
      const a = stitched[j - 1],
        b = stitched[j],
        t = (s - lengths[j - 1]) / (lengths[j] - lengths[j - 1]);
      return point(mix(a.x, b.x, t), mix(a.y, b.y, t));
    };
    out.push({ rim, rows, seed });
  }
  return out;
}

let sharedFalls: Promise<ReturnType<typeof prepareFallingWater>> | undefined;

export function fallingWater() {
  return (sharedFalls ??= loadPaint(fallPigmentUrl).then(prepareFallingWater));
}

export async function makeIslandWater(
  world: ReturnType<typeof islandSurvey> & { waterSurvey?: boolean },
) {
  const prepare = await fallingWater();
  const flows = world.isleStreams
    .filter((stream) => stream.length)
    .map((stream) => survey(stream, paintSurvey.lakes))
    .filter((flow) => flow !== undefined);
  // The pigment atlases are registered to the original Heartland survey.
  // A generated channel borrows whichever painted bed best fits its width
  // and length; the map's current rivers need not occupy the old coordinates.
  const beds = paintSurvey.ribbons.map((rows) => {
    const halfWidths = rows
      .map((r) => Math.hypot(r[3] - r[5], r[4] - r[6]) * 0.5)
      .sort((a, b) => a - b);
    return { rows, width: halfWidths[halfWidths.length >> 1], length: rows[rows.length - 1][0] };
  });
  const surfaces = flows.map((flow) => {
    const halfWidths = flow.stations.map((p) => p.w).sort((a, b) => a - b),
      w = halfWidths[halfWidths.length >> 1];
    const cost = (bed) =>
      Math.abs(Math.log(w / bed.width)) + 0.06 * Math.abs(Math.log(flow.length / bed.length));
    const best = beds.reduce((best, bed) => (cost(bed) < cost(best) ? bed : best));
    const lake = paintSurvey.lakes[Math.floor(flow.seed * paintSurvey.lakes.length)];
    return surfaceSheet(flow, best.rows, lake);
  });

  let falls: FallingWater[] = [];
  const catchment = new Path2D();
  for (const { footprint } of surfaces) catchment.addPath(footprint);
  let current;
  return {
    catchment,
    attach(native, cliffDepthAt, drawBridges, drawNearCliffs) {
      current = native?.addCatchments(surfaces.map((s) => s.field));
      falls = flows.map((flow, i) =>
        prepare({
          rim: surfaces[i].rim,
          rows: surfaces[i].rows,
          island: true,
          fits: world.fits,
          height: 1.7 + 0.7 * flow.seed,
          seed: flow.seed,
          headwater: flow.stream.headwater,
          cliffDepthAt,
          drawBridges,
          drawNearCliffs,
        }),
      );
      if (!world.rebuildFreshwater)
        falls.push(
          ...nativeOutlets(world).map((flow) => prepare({ ...flow, drawBridges, drawNearCliffs })),
        );
    },
    drawCurrent(ctx: CanvasRenderingContext2D, nav, seconds: number, islandTops) {
      if (!current) return;
      ctx.save();
      ctx.clip(islandTops);
      ctx.clip(catchment);
      current(ctx, nav, seconds);
      ctx.restore();
    },
    drawSurface(ctx: CanvasRenderingContext2D) {
      for (const s of surfaces) {
        ctx.save();
        ctx.clip(s.footprint);
        s.drawBank(ctx);
        ctx.restore();
      }
    },

    prepareFalls(tops) {
      return Promise.all(falls.map((fall) => fall.prepare(tops)));
    },
    drawFalls(ctx: CanvasRenderingContext2D, seconds = 0, islandTops) {
      for (const fall of falls) fall(ctx, seconds, islandTops);
    },
  };
}
