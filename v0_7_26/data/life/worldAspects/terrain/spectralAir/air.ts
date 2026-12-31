import type {
  PaintCell,
  TerrainSurvey,
} from '../../../../../screens/worldShaping/terrain/province';
import type { WorldLandscape } from '../../../../../types/worldAspectRendering';
import { makeRoutes, makeWinds, type WindRoute } from './winds';
import { across, center, offsets, random } from '../../../../../screens/worldShaping/terrain/hex';
import { groundBounds } from '../../../../../screens/worldShaping/terrain/projection';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { findWells, fins, inFin, inPocket, pockets } from './placement';
import { makeFloor } from './floor';
import { makeFins } from './fins';
import { makeWells } from './wells';
import { fitUprights } from '../../../../../screens/worldShaping/terrain/relief';

const key = (q: number, r: number) => q + ',' + r;

// Moving a formation by whole hexes keeps the original drawing scale.
function formations() {
  const points = [...pockets, ...fins.flat()];
  const margin = Math.max(...pockets.map(([, , rx, ry]) => Math.max(rx, ry))) + 1;
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const left = (Math.min(...xs) - margin) / 1.5;
  const right = (Math.max(...xs) + margin) / 1.5;
  const top = (Math.min(...ys) - margin) / (Math.sqrt(3) * scenePitch);
  const bottom = (Math.max(...ys) + margin) / (Math.sqrt(3) * scenePitch);
  const cells = new Map();
  const stones: { q: number; r: number }[] = [];
  for (let q = Math.ceil(left); q <= right; q++) {
    for (let r = Math.ceil(top - q / 2); r <= bottom - q / 2; r++) {
      const [x, z] = center({ q, r });
      const y = z * scenePitch;
      if (inPocket(x, y)) cells.set(key(q, r), { q, r, xy: [x, y], terrain: 'windWell' });
      else if (inFin(x, y)) stones.push({ q, r });
    }
  }
  for (const c of cells.values()) c.near = across.map(([i, j]) => cells.get(key(c.q + i, c.r + j)));
  const wells = findWells([...cells.values()]);
  // The seven streams are authored in pocket order. Keep each one with its
  // own hollow instead of snapping all seven to the nearest surviving well.
  const routes = makeRoutes({ windWells: wells });
  const beds = pockets.map(([x, y], i) => {
    const distance = (w) => Math.hypot(w.center[0] - x, w.center[1] - y);
    const well = wells.reduce((a, b) => (distance(a) < distance(b) ? a : b));
    return { cells: well.cells, route: routes[i] };
  });
  return { beds, stones };
}

const { beds, stones } = formations();

const smallest = Math.min(...beds.map((bed) => bed.cells.length));

const pocket = beds.find((bed) => bed.cells.length === smallest);

// A whole wood can follow a thin spur between two shores. Fit one small
// hollow near those trees, reducing the radius of the native spiral and
// its mineral rim together. Never borrow cells from a ridge or channel.
function smallHollow(land, forest, fits) {
  if (!pocket) return;
  let best;
  for (const c of land.values()) {
    const scale = [1, 0.85, 0.7, 0.55].find((s) => fits(c, s));
    if (!scale) continue;
    const [x, y] = c.xy;
    const distance = Math.min(
      ...forest.map(({ xy }) => Math.hypot(x - xy[0], (y - xy[1]) / scenePitch)),
    );
    const score = scale - 0.08 * distance;
    if (best && best.score >= score) continue;
    best = {
      score,
      scale,
      q: c.q - pocket.cells[0].q,
      r: c.r - pocket.cells[0].r,
      basin: [c],
      rocks: [],
      route: pocket.route,
    };
  }
  if (best) best.basin[0].wellScale = best.scale;
  return best;
}

function place(world) {
  const { terrain } = world.mapping;
  const { anchor, inside } = world.layout;
  const land = new Map();
  const ridges: PaintCell[] = [];
  const sheltered = new Set();
  // Test all six corners against the projected bank. Checking only the
  // centre or scoring an exposed cell lower leaves diagonal cuts in wells.
  function fits({ xy: [x, y] }, scale: number) {
    const span = 1.07 * scale;
    return !inside || offsets.every(([u, v]) => inside(x + u * span, y + v * scenePitch * span));
  }
  for (const c of world.cells) {
    c.feature = c.terrain;
    if (c.terrain === 'lake') {
      c.terrain = terrain.lake;
      continue;
    }
    if (
      c.reserved ||
      (c.q === -anchor.q && c.r === -anchor.r) ||
      c.near.some((neighbor) => neighbor?.tile.settlement)
    ) {
      c.terrain = terrain.plain;
      continue;
    }
    if (c.terrain === 'ridge') {
      ridges.push(c);
      c.terrain = terrain.ridge;
      continue;
    }
    if (fits(c, 1)) sheltered.add(c);
    c.terrain = terrain.plain;
    land.set(c.key, c);
  }
  // Keep the hollow intact wherever possible. On a narrow riverbank even
  // the smallest pocket may need to stop short at the waterline.
  const forest = [...land.values()].filter((c) => c.feature === 'forest');
  const routes: WindRoute[] = [];
  // Give each distinct woodland belt a hollow. The largest woods can
  // support a second pocket with a clear strip between the two.
  const count = Math.max(1, Math.ceil(forest.length / 13));
  for (let k = 0; k < count; k++) {
    let best;
    for (const [i, bed] of beds.entries()) {
      const first = bed.cells[0];
      for (const target of land.values()) {
        const q = target.q - first.q;
        const r = target.r - first.r;
        const local = (c) => land.get(key(c.q + q, c.r + r));
        const basin = bed.cells.map(local).filter((c) => sheltered.has(c));
        if (!basin.length) continue;
        const mapped = basin.filter((c) => c.feature === 'forest').length;
        const cover = new Set();
        for (const c of basin)
          for (const n of c.near) {
            if (n?.feature === 'forest' && land.has(n.key)) cover.add(n);
          }
        if (forest.length && !mapped && !cover.size) continue;
        const intact = basin.length === bed.cells.length;
        if (!intact && bed.cells.length > smallest) continue;
        const rocks = ridges.length
          ? []
          : stones.map(local).filter((c) => c?.feature === 'plain' && c.near.every(Boolean));
        const shelter = basin.filter((c) => c.near.every(Boolean)).length / basin.length;
        const score =
          3 * shelter +
          (intact ? 2 : 0) +
          cover.size * 0.42 +
          (4 * mapped) / basin.length +
          Math.min(2, rocks.length) -
          Math.abs(basin.length - Math.min(land.size / 7, forest.length || land.size)) +
          random(anchor, i + 1) +
          random(target, i) * 0.25;
        if (!best || score > best.score) best = { score, q, r, basin, rocks, route: bed.route };
      }
    }
    if (!best && k === 0 && forest.length) best = smallHollow(land, forest, fits);
    if (!best) break;
    for (const c of best.basin) {
      c.terrain = terrain.forest;
      land.delete(c.key);
      for (const n of c.near) if (n) land.delete(n.key);
    }
    for (const c of best.rocks) {
      c.terrain = terrain.ridge;
      land.delete(c.key);
    }
    const [x, z] = center(best);
    const { route } = best;
    routes.push({
      ...route,
      lo: route.lo + x,
      hi: route.hi + x,
      anchor: route.anchor + x,
      height: (u: number) => route.height(u - x) + z * scenePitch,
    });
  }
  return routes;
}

// The floor's mipmaps and the wind's scratch surface are shared across the
// atlas. Paint in global coordinates so seams never reset the mineral grain.
let floor, windLayer;

function floorExtent() {
  const { left, right, top, bottom } = groundBounds;
  return [
    { xy: [1.5 * left - 2, Math.sqrt(3) * top * scenePitch - 2] },
    { xy: [1.5 * right + 2, Math.sqrt(3) * bottom * scenePitch + 2] },
  ];
}

export async function spectralAir(survey: TerrainSurvey): Promise<WorldLandscape> {
  const [x, z] = center(survey.layout.anchor);
  floor ??= makeFloor({ cells: floorExtent() });
  windLayer ??= document.createElement('canvas');

  const world = {
    ...survey,
    windLayer,
    windRoutes: place(survey),
    windWells: findWells(survey.cells),
  };
  const [mineral, wells, fins, motion] = await Promise.all([
    floor,
    makeWells(world),
    makeFins(world.cells),
    makeWinds(world),
  ]);
  const rocks = fitUprights(world, fins);
  rocks.sort((a, b) => (a.sortZ ?? a.z) - (b.sortZ ?? b.z));
  if (world.encounterGeometry) {
    world.encounterGeometry.windFins = new Map(
      rocks.map(({ owner, x, z, width, height }) => [owner, { x, z, width, height }]),
    );
  }
  return {
    draw(ctx: CanvasRenderingContext2D, scale: number) {
      ctx.save();
      ctx.translate(-x, -z * scenePitch);
      mineral.draw(ctx, scale);
      ctx.restore();
    },
    detail(ctx: CanvasRenderingContext2D, scale: number) {
      wells.drawGround(ctx, scale);
    },
    scenery(ctx: CanvasRenderingContext2D, scale: number) {
      for (const rock of rocks) rock.draw(ctx, scale);
    },
    motion,
  };
}
