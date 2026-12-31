import type { WorldScenery } from '../../../../../types/worldScenery';
import type {
  WorldIsland,
  WorldLayout,
  WorldTerrainCell,
} from '../../../../../types/worldAspectRendering';
import type { Site } from '../../../../../screens/worldShaping/terrain/drawing';

import { across, center, random } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { landGroups, watershed } from './watershed';

// Each shoreline follows the province, including its long bays and
// peninsulas. Fit the spline control points to the solid bank.
// Distances below are in projected map units, as is the painted cliff.

export const terrain = {
  plain: 'isleGrass',
  forest: 'forest',
  ridge: 'ridge',
  lake: 'isleWater',
} satisfies Record<WorldTerrainCell['terrain'], ReturnType<WorldIsland['terrain']>>;

export interface IslandCell extends Site {
  terrain: ReturnType<WorldIsland['terrain']>;
  coastalMeadow?: boolean;
  scenery?: WorldScenery;
  near: (IslandCell | undefined)[];
  atlas?: string;
  biome: string;
  fracture: boolean;
  interior: boolean;
  poi: boolean;
  pillar: boolean;
  claimable: boolean;
  hasGround: boolean;
  reserved: boolean;
  verge: boolean;
  drop: boolean[];
  rock: number;
  wood: number;
  wet: number;
  terrainLabel?: string;
  fitShore?: (x: number, y: number) => boolean;
}
function fitShore(fits, soft, ring, scale: number) {
  const n = soft.length;
  const at = (i: number) => soft[(i + n) % n];
  const target = soft.map(([x, y], i) => {
    const a = at(i - 2),
      b = at(i + 2);
    const angle = Math.atan2(a[0] - b[0], b[1] - a[1]);
    const nx = Math.cos(angle),
      ny = Math.sin(angle);
    const fall =
      ring[i].c.terrain === 'isleWater' || ring[(i + n - 1) % n].c.terrain === 'isleWater';
    function clear(u: number, v: number, r: number) {
      const w = 0.42 * r,
        top = 0.6 * r,
        front = fall ? 1.08 : 0.97 * r;
      return (
        fits(u, v) &&
        fits(u - w, v) &&
        fits(u + w, v) &&
        fits(u, v - top) &&
        fits(u, v + front) &&
        fits(u - w * 0.74, v + front * 0.72) &&
        fits(u + w * 0.74, v + front * 0.72) &&
        fits(u - w * 0.74, v - top * 0.72) &&
        fits(u + w * 0.74, v - top * 0.72)
      );
    }
    // In an inlet the inward normal can hit the other bank. Fit a
    // smaller shoulder there instead of pushing the contour through it.
    const reach = 0.75 + 0.95 * Math.max(0, ny);
    for (let d = reach; d > 0; d -= 0.09)
      if (clear(x + nx * d, y + ny * d, scale)) return [x + nx * d, y + ny * d];
    for (const size of [scale, 0.54, 0.28]) {
      if (clear(x, y, size)) return [x, y];
      for (let d = 0.1; d < 1.15; d += 0.1)
        for (const turn of [0, -0.62, 0.62, -1.18, 1.18]) {
          const u = x - Math.cos(angle + turn) * d,
            v = y - Math.sin(angle + turn) * d;
          if (clear(u, v, size)) return [u, v];
        }
    }
    return fits(x, y) ? [x, y] : ring[i].c.xy;
  });
  for (let pass = 0; pass < 2; pass++) {
    const points = target.slice();
    for (let i = 0; i < n; i++) {
      const a = points[(i + n - 1) % n],
        p = points[i],
        b = points[(i + 1) % n];
      const k = 0.15;
      target[i] = [p[0] + k * (a[0] + b[0] - 2 * p[0]), p[1] + k * (a[1] + b[1] - 2 * p[1])];
    }
  }
  return target;
}

export function islandSurvey(layout: WorldLayout) {
  const { anchor } = layout;
  const cells: IslandCell[] = [],
    byKey = new Map<string, IslandCell>();
  function add(q: number, r: number, tile?: WorldTerrainCell) {
    const key = q + ',' + r;
    if (byKey.has(key)) return;
    const [x, z] = center({ q, r });
    const c: IslandCell = {
      near: [],
      reserved: false,
      verge: false,
      drop: [],
      rock: 0,
      wood: 0,
      wet: 0,
      q,
      r,
      key,
      xy: [x, z * scenePitch],
      atlas: tile && terrain[tile.terrain],
      biome: 'enlightenment',
      terrain: 'skyChasm',
      fracture: false,
      interior: !!tile,
      poi: !!tile?.settlement,
      pillar: !!tile?.landmark,
      claimable: false,
      hasGround: false,
    };
    byKey.set(key, c);
    cells.push(c);
    return c;
  }
  for (const tile of layout.cells) add(tile.q + anchor.q, tile.r + anchor.r, tile);
  const province = cells.slice();
  // Air around the survey lets the original contour turn back on itself.
  // It also gives the waterfall a depth test beyond the last occupied hex.
  let ring = province;
  for (let i = 0; i < 2; i++) {
    const next: IslandCell[] = [];
    for (const c of ring)
      for (const [q, r] of across) {
        const n = add(c.q + q, c.r + r);
        if (n) next.push(n);
      }
    ring = next;
  }
  for (const c of cells) c.near = across.map(([q, r]) => byKey.get(c.q + q + ',' + (c.r + r)));
  const [x, z] = center(anchor);
  const fits = (u: number, v: number) => layout.inside?.(u - x, v - z * scenePitch) ?? true;
  const shore = (soft, ring) =>
    fitShore(fits, soft, ring, Math.min(1, 0.34 + province.length / 95));
  for (const c of province) {
    c.reserved = c.poi || c.pillar || c.near.some((n) => n?.poi);
    c.fitShore = shore;
    // Leave the last row beneath the front escarpment for its stone
    // and falls. The fitted shore uses the rest of the province.
    if (c.reserved || c.near[1]?.interior) c.terrain = terrain.plain;
    const [u, v] = c.xy;
    c.verge = !fits(u, v - 1.42) || !fits(u - 1.12, v) || !fits(u + 1.12, v);
  }
  // A narrow tail of the province must not leave a freestanding spike.
  const groups = landGroups(province);
  const land = groups.find((g) => g.some((c) => c.reserved)) ?? groups[0];
  if (!land) throw Error('Missing island at ' + anchor.q + ',' + anchor.r);
  for (const group of groups) if (group !== land) for (const c of group) c.terrain = 'skyChasm';
  // Sample the original belts before planting the meadow. A ridge or
  // forest crossing a coast can still seed the adjacent shoulder, even
  // when its centre now falls just outside the island.
  for (const c of land) {
    const strength = (terrain) =>
      (c.atlas === terrain ? 1 : 0) + 0.25 * c.near.filter((n) => n?.atlas === terrain).length;
    c.wood = strength(terrain.forest);
    c.rock = strength(terrain.ridge);
    c.wet = strength(terrain.lake);
    c.hasGround = true;
    c.claimable = !c.reserved;
  }
  for (const c of land) {
    // Leave clear sky beneath the actual lip, even with a non-sky neighbour.
    c.drop = c.near.slice(0, 3).map((n) => {
      if (!n?.interior || n.hasGround || !fits(c.xy[0], c.xy[1] + 1.4)) return false;
      const u = (c.xy[0] + n.xy[0]) / 2 - x;
      const v = (c.xy[1] + n.xy[1]) / 2 - z * scenePitch;
      return layout.inside?.(u, v + 0.94) ?? true;
    });
  }
  const candidates = (usable) =>
    landGroups(land.filter((c) => !c.reserved && usable(c))).find(
      (group) => group.length >= 2 && group.some((c) => c.drop.some(Boolean)),
    );
  let dry = candidates((c) => !c.verge) ?? [];
  const surveyedWater = province.some((c) => c.atlas === terrain.lake);
  if (surveyedWater && dry.length < 3) {
    dry =
      candidates((c) => {
        const [u, v] = c.xy;
        return fits(u - 0.47, v) && fits(u + 0.47, v) && fits(u, v - 0.56);
      }) ?? dry;
  }
  // The broadest shelves can support the lake, two woods and
  // a ridge. Vary the smaller islands independently of claim order.
  const rank =
    land.length >= 30 && random(anchor, 288) < 0.55 ? 0 : 1 + Math.floor(random(anchor, 582) * 3);
  const overLake = land.filter((c) => c.atlas === terrain.lake).length >= land.length / 3;
  const basin = overLake
    ? dry.length >= 14
      ? 'lake'
      : 'tarn'
    : ['lake', 'spring', 'tarn', 'rill'][rank];
  let stream =
    dry.length >= 5
      ? watershed(dry, basin)
      : surveyedWater && dry.length >= 3
        ? watershed(dry, 'rill')
        : undefined;
  if (!stream && surveyedWater) {
    // At a town on a narrow shelf there may only be room for a
    // spring and its spillway between the houses and the bank.
    const room = (c) => {
      const [u, v] = c.xy;
      let d = 0.1;
      while (d < 1.6 && fits(u - d, v) && fits(u + d, v) && fits(u, v - d)) d += 0.1;
      return d;
    };
    const spring = land
      .filter((c) => !c.reserved && c.drop.some(Boolean))
      .sort((a, b) => room(b) - room(a))[0];
    if (spring) stream = watershed([spring], 'spring');
  }
  return {
    cells,
    byKey,
    land,
    fits,
    rank,
    stream,
    isleStreams: stream ? [stream] : [],
    hardBiomeEdges: true,
    rebuildFreshwater: true,
  };
}
