import { isWebGLEnabled } from '../../../../../components/contexts/vfx/webglGate';
import { prepareIslands } from './detail';
import { type CliffPlate, type Crossing, findCrossings, makeIsles, shorelineAt } from './islands';
import { type IslandCell, islandSurvey } from './layout';
import type {
  WorldAtlas,
  WorldIslandArt,
  WorldLandscape,
  WorldLayout,
} from '../../../../../types/worldAspectRendering';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { plantIsland } from './watershed';
import { createRiverRenderer } from './islandRiver';
import { createFlatScenery } from '../../../../../screens/worldShaping/terrain/mountains/scenery';
import { center, fromPlane } from '../../../../../screens/worldShaping/terrain/hex';
import { hexRadius, scenePitch } from '../../../../../util/worldSceneSite';
import { meadowMaterial } from './meadow';
import { fallingWater, makeIslandWater } from './water';
import { makeBridges } from './bridges';
import { loadCliffs, plateEdge } from './edges';

export interface PaintedIsland extends WorldIslandArt {
  point(p: number[]): { x: number; y: number };
  cells: IslandCell[];
  plates: CliffPlate[];
  prepareFalls(): Promise<void[]> | undefined;
  drawNearCliffs: Awaited<ReturnType<typeof makeIsles>>['drawNearCliffs'];
}
let common: ReturnType<typeof materials> | undefined;
let islandRenderer: ReturnType<typeof createRiverRenderer> | undefined;

export function preloadSky() {
  return Promise.all([
    loadCliffs(),
    (common ??= materials()),
    isWebGLEnabled() && (islandRenderer ??= createRiverRenderer([])),
  ]);
}

async function materials() {
  const sky = new Path2D();
  sky.rect(-300, -300, 600, 600);
  const [fall, backdrop] = await Promise.all([
    fallingWater(),
    makeIsles({
      cells: [],
      byKey: new Map(),
      backdrop: [{ xy: [-18, -12] }, { xy: [18, 12] }],
      sky,
    }),
  ]);
  return { fall, clouds: backdrop.drawSky };
}

// Intersect a surveyed channel with either side of the plate.
// The waterfall renderer needs a curved lip and two upstream bank sections.
function mouthAt(lines, { from, to, river, material }) {
  if (!material || material.floating) return;
  const x = (from.x + to.x) / (2 * hexRadius),
    y = (from.y + to.y) / (2 * hexRadius);
  const dx = (to.x - from.x) / hexRadius,
    dz = (to.y - from.y) / (hexRadius * scenePitch);
  let nearest = Infinity,
    line,
    cut;
  for (const points of lines)
    for (let i = 1; i < points.length; i++) {
      const [u, v] = points[i],
        [a, b] = points[i - 1];
      // A channel seen end-on at the side of a plate still throws a
      // short tongue of spray into the open air before it falls.
      if ((a - u) * dz + ((v - b) / scenePitch) * dx <= 0) continue;
      const distance = Math.hypot(u - x, (v - y) / scenePitch);
      if (distance < 1 && distance < nearest && river.contains(u, v / scenePitch)) {
        nearest = distance;
        line = points;
        cut = i;
      }
    }
  if (!line) return;
  const wet = ([u, v]) => river.contains(u, v / scenePitch);
  // The arbitrary start of a closed coast can bisect a channel.
  const last = line.length - 1;
  if (line[0][0] === line[last][0] && line[0][1] === line[last][1] && wet(line[0])) {
    const start = line.findIndex((p) => !wet(p));
    if (start < 0) return;
    line = [...line.slice(start, last), ...line.slice(0, start + 1)];
    cut = (cut - start + last) % last;
  }
  let left = cut,
    right = cut;
  while (left + 1 < line.length && wet(line[left + 1])) left++;
  while (right > 0 && wet(line[right - 1])) right--;
  // Refine both intersections. Stopping at the last wet survey sample
  // leaves a dry notch between each bank and an oblique fall.
  const bank = (i: number, step: number) => {
    const p = line[i],
      q = line[i + step];
    if (!q) return i;
    let wetEnd = 0,
      dryEnd = 1;
    for (let j = 0; j < 9; j++) {
      const t = (wetEnd + dryEnd) * 0.5;
      if (wet([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])])) wetEnd = t;
      else dryEnd = t;
    }
    return i + step * wetEnd;
  };
  const first = bank(left, 1),
    lastWet = bank(right, -1);
  const rim = (u: number) => {
    const at = first + (lastWet - first) * (0.5 + 0.5 * u),
      i = Math.max(0, Math.min(line.length - 2, Math.floor(at))),
      t = at - i;
    const p = line[i],
      q = line[i + 1];
    return { x: p[0] + t * (q[0] - p[0]), y: p[1] + t * (q[1] - p[1]) };
  };
  const { x: a, y: b } = rim(-1),
    { x: c, y: d } = rim(1);
  const span = Math.hypot(c - a, (d - b) / scenePitch);
  if (span < 0.16 || span > 1.8) return;
  // The banks, not the last step on the hex grid, determine whether
  // the landing is visible. A diagonal approach can meet a vertical wall.
  const facing = (c - a) / Math.hypot(c - a, d - b);
  const rear = facing < -0.57 || (dx === 0 && dz < 0 && facing < 0.52);
  // Look back inside the channel to find the local tangent. The last
  // hex step often cuts a bend or meets the bank almost sideways.
  const mid = rim(0);
  const run = Math.hypot(dx, dz * scenePitch);
  const back = Math.min(0.36, span * 0.78) / run;
  const bx = mid.x - back * dx,
    by = mid.y - back * dz * scenePitch;
  const vx = (dz * scenePitch) / run,
    vy = -dx / run;
  function extent(sign: number) {
    let u = 0;
    while (u < span && wet([bx + sign * u * vx, by + sign * u * vy])) u += 0.009;
    return sign * u;
  }
  const offset = Math.max(-0.12, Math.min(0.12, (extent(1) + extent(-1)) * 0.5));
  const sx = dx - (vx * offset) / back,
    sz = dz - (vy * offset) / (back * scenePitch);
  const rows = [-1, 0].map((t: number) => [
    t,
    mid.x + sx * t,
    mid.y / scenePitch + sz * t,
    a + sx * t,
    b / scenePitch + sz * t,
    c + sx * t,
    d / scenePitch + sz * t,
  ]);
  const seed = Math.abs(Math.sin(x * 43 + y * 17));
  // A rear outlet falls behind its own bank. Only the round, foaming
  // shoulder is visible above it. Follow the normal of the surveyed rim.
  const arch = rear
    ? (lip, u: number, t: number) => {
        const normal = Math.hypot(b - d, c - a);
        const nx = (b - d) / normal,
          ny = (c - a) / normal;
        const reach = Math.min(0.115, span * 0.17) * Math.sqrt(1 - 0.996 * u * u);
        const advance = reach * t * (2 - t);
        return {
          x: lip.x + advance * (nx * 0.8 + dx * 0.21),
          y: lip.y + advance * (ny * 0.8 + dz * 0.21),
        };
      }
    : undefined;
  const approach = (u: number) => {
    const { x, y } = rim(u);
    const scale = Math.hypot(sx, sz * scenePitch);
    let reach = 0;
    for (let i = 1; i <= 14; i++) {
      const d = (0.02 * i) / scale;
      if (!river.contains(x - d * sx, y / scenePitch - d * sz)) break;
      reach = d;
    }
    reach *= 1 - u ** 10;
    return { x: x - reach * sx, y: y - reach * sz * scenePitch };
  };
  return {
    rim,
    rows,
    material,
    facing,
    seed,
    arch,
    approach,
  };
}

// The border survey returns fresh arrays on each claim. Keep only the
// last live renderer, comparing the actual curves and source objects.
let lastCoast;

let surveyId = 0;

const surveys = new WeakMap();

const same = (a, b) => a.length === b.length && a.every((p, i) => p === b[i]);

const sameMouth = (a, b) =>
  a.from === b.from && a.to === b.to && a.river === b.river && a.material === b.material;

// An outlet's trajectory and masks only depend on the nearby geometry.
// The longest mainland drop is under seven units. Include the upstream
// bend, the rim's shoulder and the full spray on either side as well.
function outletSurvey(banks, mouth, islands, shelves) {
  const x = (mouth.from.x + mouth.to.x) / (2 * hexRadius);
  const y = (mouth.from.y + mouth.to.y) / (2 * hexRadius);
  const near = (u: number, v: number) => Math.abs(u - x) <= 12 && Math.abs(v - y) <= 12;
  const points: (number | null)[] = [];
  for (const line of banks) {
    let inside = false;
    for (const [u, v] of line) {
      if (!near(u, v)) {
        inside = false;
        continue;
      }
      if (!inside) points.push(null);
      points.push(u, v);
      inside = true;
    }
  }
  const masks: { x: number; y: number; w: number; h: number }[] = [];
  for (const island of islands)
    if (island.cells.some((c) => near(c.xy[0], c.xy[1]))) {
      masks.push(island, ...island.plates.map((p) => p.paper));
    }
  for (const shelf of shelves)
    if (
      shelf.x / hexRadius <= x + 12 &&
      (shelf.x + shelf.w) / hexRadius >= x - 12 &&
      shelf.y / hexRadius <= y + 12 &&
      (shelf.y + shelf.h) / hexRadius >= y - 12
    )
      masks.push(shelf);
  return { mouth, points, masks };
}

// Both infinite skies expose the same plate. An isolated night province
// does not depend on an Enlightenment island being on the map.
export async function createCoast(lines, mouths, islands, fits, shelves, shelfPatches) {
  const id = ++surveyId;
  const previous = lastCoast?.deref();
  const old = previous && surveys.get(previous);
  const shores = JSON.stringify(lines);
  const masks = [
    ...islands,
    ...islands.flatMap((i) => i.plates.map((p) => p.paper)),
    ...(shelfPatches ?? [shelves]),
  ];
  if (
    old &&
    old.shores === shores &&
    same(old.masks, masks) &&
    mouths.length === old.mouths.length &&
    mouths.every((m, i) => sameMouth(m, old.mouths[i]))
  )
    return previous;
  const banks = lines.map((line) =>
    line.map(([x, y, biome, sky]) => [x / hexRadius, y / hexRadius, biome, sky]),
  );
  // Start independent island curtains while surveying the mainland.
  const curtains = islands.map((island: { prepareFalls(): Promise<void[]> | undefined }) =>
    island.prepareFalls(),
  );
  const [edge, { clouds, fall }] = await Promise.all([plateEdge(banks), (common ??= materials())]);
  const tops = new Path2D(shelves);
  for (const art of islands) tops.addPath(art.top);
  const drawNearCliffs = (...args) => {
    for (const art of islands) art.drawNearCliffs(...args);
  };
  const outlets = mouths.map((mouth) => {
    const survey = outletSurvey(banks, mouth, islands, shelfPatches ?? []);
    const cached = shelfPatches && old?.outlets.find((o) => sameMouth(o.mouth, mouth));
    if (cached && same(survey.points, cached.points) && same(survey.masks, cached.masks))
      return cached;
    const channel = mouthAt(banks, mouth);
    if (!channel) return survey;
    const draw = fall({ ...channel, fits, cliffDepthAt: edge.depthAt, drawNearCliffs });
    return { ...survey, channel, draw };
  });
  const brinks = new Path2D();
  for (const { channel } of outlets) {
    if (!channel) continue;
    const { rim, approach, rows } = channel;
    // The upstream section determines the direction. The contour can
    // bend independently of it at shoulders and oblique crossings.
    const dx = rows[1][1] - rows[0][1];
    const dy = (rows[1][2] - rows[0][2]) * scenePitch;
    // Cross the antialiased outline to avoid a hairline through the crest.
    const overlap = 0.06 / Math.hypot(dx, dy);
    for (let i = 0; i <= 48; i++) {
      const { x, y } = rim(i / 24 - 1);
      if (!i) brinks.moveTo(x + dx * overlap, y + dy * overlap);
      else brinks.lineTo(x + dx * overlap, y + dy * overlap);
    }
    for (let i = 48; i >= 0; i--) {
      const { x, y } = approach(i / 24 - 1);
      brinks.lineTo(x, y);
    }
    brinks.closePath();
  }
  const falls = outlets.map((o) => o.draw).filter(Boolean);
  await Promise.all([edge.ready, ...curtains, ...falls.map((draw) => draw.prepare(tops))]);
  const coast = {
    clouds,
    brinks,
    draw: edge.draw,
    falls: falls.length
      ? (ctx: CanvasRenderingContext2D, t: number) => {
          for (const draw of falls) draw(ctx, t, tops);
        }
      : undefined,
  };
  surveys.set(coast, { shores, masks, mouths, outlets });
  if (id === surveyId) lastCoast = new WeakRef(coast);
  return coast;
}

// The painter fits a massif to its hex. A curved island can cut the toes
// off that hex, or put a mainland cliff directly behind the summit.
function seatRidge(prop, world, top: Path2D, probe: CanvasRenderingContext2D) {
  if (!prop.owner) return prop;
  const [x, y] = world.byKey.get(prop.owner).xy;
  const bottom = prop.z * scenePitch - y;
  function fits(scale: number) {
    const half = prop.width * scale * 0.43;
    const foot = y + bottom * scale;
    const peak = foot - prop.height * scale - 0.33;
    return (
      world.fits(x, peak) &&
      probe.isPointInPath(top, x, peak + 0.48) &&
      probe.isPointInPath(top, x - half, foot - prop.height * scale * 0.36) &&
      probe.isPointInPath(top, x + half, foot - prop.height * scale * 0.36) &&
      probe.isPointInPath(top, x, foot) &&
      probe.isPointInPath(top, x - half, y + bottom * scale * 0.42) &&
      probe.isPointInPath(top, x + half, y + bottom * scale * 0.42)
    );
  }
  if (fits(1)) return prop;
  const scale = [0.93, 0.86, 0.79, 0.72, 0.65, 0.57].find(fits) ?? 0.5;
  return {
    ...prop,
    draw(ctx: CanvasRenderingContext2D, density: number) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.translate(-x, -y);
      prop.draw(ctx, density * scale);
      ctx.restore();
    },
  };
}

export async function enlightenment(
  { layout }: { layout: WorldLayout },
  art: WorldAtlas,
): Promise<WorldLandscape> {
  const world = islandSurvey(layout);
  const { cells, byKey, stream, rank, land } = world;
  plantIsland(land, rank, stream);
  if (layout.raised) {
    const meadow = await meadowMaterial(world, art);
    const [x, z] = center(layout.anchor);
    return {
      draw(ctx) {
        ctx.save();
        ctx.translate(-x, -z * scenePitch);
        meadow(ctx);
        ctx.restore();
      },
    };
  }
  const [materialsForSky, meadow, isles] = await Promise.all([
    (common ??= materials()),
    meadowMaterial(world, art),
    makeIsles(world),
  ]);
  const { clouds } = materialsForSky;
  const renderer =
    stream && isWebGLEnabled() ? await (islandRenderer ??= createRiverRenderer([])) : undefined;
  // The coast is registered before the waterfall and its approach are drawn.
  const water = stream && (await makeIslandWater(world));
  water?.attach(renderer, isles.cliffDepthAt, isles.drawBridges, isles.drawNearCliffs);
  const probe = terrainContext(document.createElement('canvas'));
  // Keep open ground as painted meadow. The separate grass pass and
  // the decorative foliage sheet leave isolated fern stamps.
  const props = createFlatScenery(world, art.getImage)
    .map((prop) => seatRidge(prop, world, isles.landPath, probe))
    .sort((a, b) => (a.sortZ ?? a.z) - (b.sortZ ?? b.z));
  const [x, z] = center(layout.anchor),
    y = z * scenePitch;
  const point = ([a, b]: number[]) => ({ x: a * hexRadius, y: b * hexRadius });
  const lip = stream && shorelineAt(stream[stream.length - 1], stream.outletSide);
  const island: PaintedIsland = {
    top: isles.landPath,
    point,
    cells: cells.filter((c) => c.interior),
    plates: isles.plates,
    prepareFalls: () => water?.prepareFalls(isles.landPath),
    drawNearCliffs: isles.drawNearCliffs,
    terrain(u: number, v: number) {
      if (!probe.isPointInPath(isles.landPath, u / hexRadius, v / hexRadius)) return 'skyChasm';
      if (water && probe.isPointInPath(water.catchment, u / hexRadius, v / hexRadius))
        return 'isleWater';
      const c = byKey.get(fromPlane(u / hexRadius, v / (hexRadius * scenePitch)));
      return c?.hasGround ? c.terrain : 'isleGrass';
    },
    outlet: lip && { ...point(lip), side: stream.outletSide },
    draw(ctx: CanvasRenderingContext2D) {
      ctx.save();
      ctx.clip(isles.landPath);
      // Keep the island paper clear of grass tufts and streamside clumps.
      meadow(ctx);
      water?.drawSurface(ctx);
      ctx.restore();
      isles.drawRims(ctx);
    },
    current(ctx: CanvasRenderingContext2D, t: number) {
      if (!water) return;
      const { a: scale, e, f } = ctx.getTransform(),
        { width: w, height: h } = ctx.canvas;
      water.drawCurrent(
        ctx,
        { w, h, scale, x: (w / 2 - e) / scale, y: (h / 2 - f) / scale },
        t,
        isles.landPath,
      );
    },
    falls(ctx: CanvasRenderingContext2D, t: number) {
      water?.drawFalls(ctx, t, isles.landPath);
    },
  };
  return {
    island,
    survey: { ...world, encounterGeometry: { islandCrossings: isles.crossings } },
    globalSurvey: true,
    draw(ctx: CanvasRenderingContext2D) {
      ctx.save();
      ctx.translate(-x, -y);
      clouds?.(ctx, { x: 0, y: 0, scale: 48, w: 16000, h: 16000 });
      ctx.restore();
    },
    scenery(ctx: CanvasRenderingContext2D) {
      ctx.save();
      ctx.translate(-x, -y);
      for (const prop of props) prop.draw(ctx, ctx.getTransform().a);
      ctx.restore();
    },
  };
}

// Survey the connected claims together so arches stop on the actual shore.
// Keep the spanning tree, with each arch owned by one child island.
const spans = new WeakMap();

export function isPaintedIsland(island: WorldIslandArt): island is PaintedIsland {
  return 'cells' in island && 'plates' in island && 'prepareFalls' in island;
}
export async function linkIslands(islands: PaintedIsland[]) {
  const prepare = prepareIslands;
  const cells = islands.flatMap((i) => i.cells);
  const byKey = new Map(cells.map((c) => [c.key, c]));
  const groups = islands.map((i) => i.cells.filter((c) => c.hasGround));
  const neighbours: Crossing[][] = islands.map(() => []);
  const crossings = new Map();
  for (const edge of findCrossings({ cells, byKey }, groups)) {
    neighbours[edge.i].push(edge);
    neighbours[edge.j].push(edge);
  }
  const visited = new Set();
  for (const start of islands.keys()) {
    if (visited.has(start)) continue;
    const queue = [start];
    visited.add(start);
    for (const i of queue)
      for (const edge of neighbours[i]) {
        const j = edge.i === i ? edge.j : edge.i;
        if (visited.has(j)) continue;
        visited.add(j);
        queue.push(j);
        const a = islands[edge.i],
          b = islands[edge.j];
        if (!spans.has(a)) spans.set(a, new WeakMap());
        const links = spans.get(a);
        if (!links.has(b)) {
          const sky = new Path2D();
          sky.rect(-300, -300, 600, 600);
          sky.addPath(a.top);
          sky.addPath(b.top);
          edge.number = Math.abs(edge.start.q + edge.end.r);
          links.set(b, makeBridges([edge], sky, [...a.plates, ...b.plates]));
        }
        const { drawBridges } = await links.get(b);
        const builder = islands[j];
        const u = a.point(edge.shoreA),
          v = b.point(edge.shoreB);
        crossings.set(builder, {
          span: drawBridges,
          bridge: builder === a ? { a: u, b: v } : { a: v, b: u },
        });
      }
  }
  // Finish the shared plates and the proposed bridges before sampling
  // the shore for falls. The live links remain valid until publication.
  prepare(islands.map(({ plates }, i) => ({ plates, span: crossings.get(islands[i])?.span })));
  return () => {
    for (const island of islands) {
      const crossing = crossings.get(island);
      island.span = crossing?.span;
      island.bridge = crossing?.bridge;
    }
  };
}
