import type {
  PaintCell,
  TerrainSurvey,
} from '../../../../../screens/worldShaping/terrain/province';
import type { WorldAtlas, WorldLandscape } from '../../../../../types/worldAspectRendering';
import { fromPlane, offsets, random } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { makeAsh } from './ash';
import { makeUpdrafts } from './updrafts';
import { makeScarps } from './scarps';
import { fitUprights, props, soilCells } from '../../../../../screens/worldShaping/terrain/relief';
import {
  insetBeds,
  markGround,
  shapeTerrain,
} from '../../../../../screens/worldShaping/terrain/survey';
// Test the full scarp before its saddles are drawn, or leave a small
// margin around the native fitter's sample points on a single outcrop.
function emberFooting(world: TerrainSurvey, x: number, y: number, radius: number) {
  const { inside } = world.layout;
  return offsets.every(([u, v]) => {
    // Sample just inside the hex so that a shared vertex has one owner.
    const cell = world.byKey.get(
      fromPlane(x + u * radius * 0.98, y / scenePitch + v * radius * 0.98),
    );
    return (
      cell &&
      !cell.reserved &&
      cell.feature !== 'lake' &&
      (!inside || inside(x + u * radius, y + v * scenePitch * radius))
    );
  });
}

// Grow a short oblique ridge from both ends. Favour a straight continuation
// over folding the belt back on itself or stacking peaks vertically.
function emberRun(seed, available) {
  const run = [seed];
  available.delete(seed);
  const length = (seed.spur ? 3 : 4) + Math.floor(random(seed, 819) * 3);
  for (let i = 1; i < length; i++) {
    const tip = run.at(-1),
      prev = run.at(-2);
    const options = tip.near.filter(
      (n) => available.has(n) && !n.near.some((k) => k !== tip && run.includes(k)),
    );
    const score = (n) =>
      random(n, 843) +
      (n.q === tip.q ? 0 : 0.42) +
      (prev && prev.q + n.q === 2 * tip.q && prev.r + n.r === 2 * tip.r ? 0.32 : 0);
    const next = options.sort((a, b) => score(b) - score(a))[0];
    if (next && score(next) > 0.13) {
      available.delete(next);
      run.push(next);
    }
    run.reverse();
  }
  return run;
}

// A single cell handed to makeScarps is always a summit. Link the
// neighbours in each run and leave ash between parallel spurs.
function emberScarps(world: TerrainSurvey) {
  const { anchor } = world.layout;
  const crags: PaintCell[] = [];
  const fits = ([x, y]) => emberFooting(world, x, y, 1);
  const rocks = new Map();
  for (const c of world.cells) {
    const spur = c.terrain === 'basaltSpur';
    if (!spur && c.terrain !== 'cinderRidge') continue;
    // The atlas coordinates seed the rock paintings. Keep the local key
    // and projected position for the painter's ownership and lake light.
    const rock = {
      ...c,
      spur,
      rank: 0,
      q: c.q + anchor.q,
      r: c.r + anchor.r,
      terrain: 'cinderRidge',
    };
    const shore = c.near.some((n) => n?.terrain === 'fireLake');
    rock.rank = 2 * c.prominence + random(rock, 810) + (shore ? 0.8 : 0);
    rocks.set(c, rock);
  }
  for (const [c, rock] of rocks) {
    rock.near = c.near.map((n) => rocks.get(n)).filter((n) => n && n.spur === rock.spur);
  }
  const unseen = new Set(rocks.values());
  for (const first of unseen) {
    const belt = [first];
    unseen.delete(first);
    for (const c of belt) for (const n of c.near) if (unseen.delete(n)) belt.push(n);
    const available = new Set(belt.filter((c) => fits(c.xy)));
    const ordered = belt.sort((a, b) => b.rank - a.rank);
    const start = crags.length;
    for (const seed of ordered) {
      if (!available.has(seed)) continue;
      const run = emberRun(seed, available);
      if (run.length < 2) continue;
      for (const c of run) {
        for (const n of c.near) available.delete(n);
        c.near = c.near.filter((n) => run.includes(n));
        // Pull the low tips into the saddle before making the shared
        // scree, so that the feet and the join move as one.
        if (c.near.length === 1) {
          const next = c.near[0];
          const steep = next.q === c.q;
          const f = (steep ? 0.28 : c.spur ? 0.13 : 0.04) + 0.16 * random(c, 821);
          const xy = c.xy.map((v, i) => v + (next.xy[i] - v) * f);
          if (steep) {
            // Offset the two ends of a steep run in opposite directions.
            const lean = Math.sign(c.r - next.r) * (random(next, 907) < 0.5 ? -1 : 1);
            xy[0] += lean * (0.35 + 0.17 * random(c, 931));
            if (!fits(xy)) xy[0] = c.xy[0];
          }
          if (fits(xy)) c.xy = xy;
        }
        crags.push(c);
      }
    }
    // Fit a single rock where a narrow strip has no complete saddle.
    if (start === crags.length) {
      const best = ordered.find((c) => fits(c.xy)) ?? ordered[0];
      crags.push({ ...best, near: [] });
    }
  }
  return crags;
}

async function emberRelief(world: TerrainSurvey, art: WorldAtlas) {
  const crags = emberScarps(world);
  const lakes = world.cells.filter((c) => c.terrain === 'fireLake');
  const peaks = await makeScarps({ cells: [...crags, ...lakes] }, art);
  // makeScarps draws the joint scree with its uphill neighbour. Only
  // independent outcrops can move without tearing that painting apart.
  const joined = peaks.filter((p) => p.cell.near.length);
  const margin = (x: number, y: number) => emberFooting(world, x, y, 0.1);
  return joined.concat(
    fitUprights(
      { ...world, layout: { inside: margin } },
      peaks.filter((p) => !p.cell.near.length),
    ),
  );
}

export async function ember(world: TerrainSurvey, art: WorldAtlas): Promise<WorldLandscape> {
  shapeTerrain(world);
  insetBeds(world, 'cinderRidge');
  markGround(world);

  const [ash, peaks, wind] = await Promise.all([
    makeAsh({ cells: soilCells(world), detail: world.detail }),
    emberRelief(world, art),
    makeUpdrafts(world),
  ]);
  return {
    draw(ctx: CanvasRenderingContext2D, scale: number) {
      ash(ctx, scale);
    },
    scenery: props(peaks),
    motion(ctx: CanvasRenderingContext2D, nav, t: number) {
      wind(ctx, t);
    },
  };
}
