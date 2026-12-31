import type {
  PaintCell,
  TerrainSurvey,
} from '../../../../../screens/worldShaping/terrain/province';
import type { WorldLandscape } from '../../../../../types/worldAspectRendering';
import type { Site } from '../../../../../screens/worldShaping/terrain/drawing';
import { random } from '../../../../../screens/worldShaping/terrain/hex';
import { makeSky } from './sky';
import { makeIslands, raisedFloor } from './islands';
import { makeDebris } from './debris';
import {
  fitPattern,
  key,
  pattern,
  shapeTerrain,
} from '../../../../../screens/worldShaping/terrain/survey';
import fragmentsPattern from '../../../../../assets/worldShaping/terrain/sunderedSky/pattern.json';

interface ShelfCell extends Site {
  near: (ShelfCell | undefined)[];
  feature: string;
  fracture?: boolean;
  prominence: number;
}
const shelves = pattern(fragmentsPattern);
function brokenShelves(world, origin) {
  const { inside } = world.layout;
  for (const c of world.cells) {
    if (c.feature === 'lake') continue;
    if (c.reserved) {
      c.terrain = 'ruinCourt';
      continue;
    }
    const [x, y] = c.xy;
    // Keep both the building court and the adjoining terrain under its
    // landmarks. The outer fragments still follow the sky pattern.
    if (
      (c.near.some((n) => n?.settlement) ||
        c.near.some((n) => n?.near.some((v) => v?.settlement))) &&
      (!inside ||
        (inside(x - 0.82, y) && inside(x + 0.82, y) && inside(x, y - 0.65) && inside(x, y + 1.53)))
    ) {
      c.terrain = 'ruinStone';
      c.fracture = false;
      continue;
    }
    if (
      inside &&
      (!inside(x - 1.56, y) ||
        !inside(x + 1.56, y) ||
        !inside(x - 1.36, y - 1.54) ||
        !inside(x + 1.36, y - 1.54) ||
        !inside(x, y - 2.62) ||
        !inside(x - 0.7, y - 1.85) ||
        !inside(x + 0.7, y - 1.85) ||
        !inside(x, y + 1.6))
    ) {
      c.terrain = 'openSky';
      continue;
    }
    const source = shelves.get(key(c.q + origin.q, c.r + origin.r));
    if (c.feature === 'plain') c.terrain = source?.terrain ?? 'openSky';
    if (c.feature === 'ridge' && c.prominence < 0.9) c.terrain = 'ruinStone';
    if (c.terrain === 'ruinStone')
      c.fracture = source?.fracture || (c.feature === 'forest' && source?.terrain === 'openSky');
  }
  // A whole ridge can lie on a thin strip of coast. Use a smaller
  // drifting stone when there is no room for the pattern's full ledge.
  const remaining = new Set<ShelfCell>(
    world.cells.filter((c) => !c.reserved && (c.feature === 'ridge' || c.feature === 'forest')),
  );
  for (const seed of remaining) {
    const run = [seed];
    remaining.delete(seed);
    for (const c of run)
      for (const n of c.near) {
        if (n && n.feature === seed.feature && remaining.delete(n)) run.push(n);
      }
    const height = (c) => c.prominence + random(c, 513) * 0.1;
    run.sort((a, b) => height(b) - height(a));
    let high = run.find((c) => c.terrain !== 'openSky');
    if (!high && inside) {
      for (const c of run) {
        const [x, y] = c.xy;
        const v = [y, y + 0.25, y - 0.25, y - 0.45].find(
          (v) =>
            inside(x - 1.25, v) &&
            inside(x + 1.25, v) &&
            inside(x - 0.88, v - 1.48) &&
            inside(x + 0.88, v - 1.48) &&
            inside(x, v + 1.16),
        );
        if (v === undefined) continue;
        c.xy = [x, v];
        c.fracture = true;
        high = c;
        break;
      }
    }
    if (high) high.terrain = world.mapping.terrain[high.feature];
  }
  if (!inside) return;
  // On a thin coast even the last fragment can be wider than the
  // visible shore. Tint and draw a smaller version of that same plate.
  for (const feature of ['ridge', 'forest']) {
    const belt = world.cells.filter((c) => c.feature === feature && !c.reserved);
    if (!belt.length || belt.some((c) => c.terrain !== 'openSky')) continue;
    for (const s of [0.66, 0.5, 0.39, 0.3]) {
      let placed = false;
      for (const c of belt) {
        const [x, y] = c.xy;
        for (const [dx, dy] of [
          [0, 0],
          [0, -0.25],
          [0.2, 0],
          [-0.2, 0],
          [0, 0.24],
          [0.4, 0],
          [-0.4, 0],
        ]) {
          const u = x + dx,
            v = y - 0.45 * s + dy;
          if (
            !inside(u - 0.8 * s, v) ||
            !inside(u + 0.8 * s, v) ||
            !inside(u, v - 0.6 * s) ||
            !inside(u - 0.4 * s, v + 1.55 * s) ||
            !inside(u + 0.4 * s, v + 1.55 * s)
          )
            continue;
          c.terrain = world.mapping.terrain[feature];
          c.fracture = true;
          c.fragment = { u, v, s };
          placed = true;
          break;
        }
        if (placed) break;
      }
      if (placed) break;
    }
  }
}

export async function sunderedSky(world: TerrainSurvey): Promise<WorldLandscape> {
  const cells: (PaintCell & { fragment?: { u: number; v: number; s: number } })[] = world.cells;
  shapeTerrain(world);
  if (world.layout.raised) {
    for (const c of cells) c.terrain = c.reserved ? 'ruinCourt' : 'ruinStone';
    return raisedFloor(world);
  }
  brokenShelves(world, fitPattern(world, shelves));
  for (const c of cells) c.claimable = c.hasGround = c.terrain !== 'openSky';

  const [sky, islands, debris] = await Promise.all([
    makeSky(world),
    makeIslands({ ...world, cells: cells.filter((c) => !c.fragment) }),
    makeDebris(cells.filter((c) => c.feature !== 'lake')),
  ]);
  const fragments: { plate: Awaited<ReturnType<typeof makeIslands>>; m: DOMMatrix; s: number }[] =
    [];
  for (const c of cells)
    if (c.fragment) {
      const { u, v, s } = c.fragment;
      const plate = await makeIslands({ cells: [c] });
      const m = new DOMMatrix().translate(u, v).scale(s).translate(-c.xy[0], -c.xy[1]);
      islands.tops.addPath(plate.tops, m);
      islands.silhouette.addPath(plate.silhouette, m);
      fragments.push({ plate, m, s });
    }
  const window = new Path2D();
  const xs = cells.map((c) => c.xy[0]),
    ys = cells.map((c) => c.xy[1]);
  // The painter fits its wash one unit past the outer cell centres. Extend
  // just that image through the two-unit blend, keeping currents and islands
  // registered to the surveyed cells.
  const left = Math.min(...xs) - 1,
    top = Math.min(...ys) - 1;
  const width = Math.max(...xs) + 1 - left,
    height = Math.max(...ys) + 1 - top;
  window.rect(left - 2, top - 2, width + 4, height + 6);
  window.addPath(islands.silhouette);
  return {
    platforms: islands.tops,
    silhouette: islands.silhouette,
    draw(ctx: CanvasRenderingContext2D, scale) {
      ctx.save();
      ctx.translate(left - 2, top - 2);
      ctx.scale((width + 4) / width, (height + 4) / height);
      ctx.translate(-left, -top);
      sky.draw(ctx, scale);
      ctx.restore();
    },
    detail(ctx: CanvasRenderingContext2D, scale: number) {
      islands(ctx, scale);
      for (const { plate, m, s } of fragments) {
        ctx.save();
        ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f);
        plate(ctx, scale * s);
        ctx.restore();
      }
    },
    motion(ctx: CanvasRenderingContext2D, nav, t: number) {
      ctx.save();
      ctx.clip(window, 'evenodd');
      sky.motion(ctx, nav, t);
      debris(ctx, nav, t);
      ctx.restore();
    },
  };
}
