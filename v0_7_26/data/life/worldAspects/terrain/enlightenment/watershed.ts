import type { IslandCell } from './layout';
import { center, random } from '../../../../../screens/worldShaping/terrain/hex';

const origin = { q: 2, r: 26 };

export const [originX, originZ] = center(origin);

export function landGroups(cells: IslandCell[]) {
  const pending = new Set(cells.filter((c) => c.terrain === 'isleGrass')),
    groups: IslandCell[][] = [];
  for (const start of cells) {
    if (!pending.delete(start)) continue;
    const land = [start];
    for (const c of land) for (const n of c.near) if (n && pending.delete(n)) land.push(n);
    groups.push(land);
  }
  return groups.sort((a, b) => b.length - a.length);
}

export function watershed(land: IslandCell[], headwater: string) {
  const members = new Set(land),
    degree = (c) => c.near.filter((n) => members.has(n)).length;
  const averageY = land.reduce((s, c) => s + c.xy[1], 0) / land.length;
  const mouths: { c: IslandCell; side: number; weight: number }[] = [];
  for (const c of land)
    for (const side of [0, 1, 2]) {
      const gap = c.near[side];
      if (gap?.terrain !== 'skyChasm' || c.drop?.[side] === false) continue;
      const forward = gap.near[side]?.terrain === 'skyChasm' ? 1 : 0;
      mouths.push({
        c,
        side,
        weight:
          (c.xy[1] - averageY) * 0.65 +
          forward * 0.8 +
          (gap.atlas === 'isleWater' ? 1.4 : 0) +
          random(c, 210 + side) * 1.0,
      });
    }
  if (!mouths.length) return;
  mouths.sort((a, b) => b.weight - a.weight);
  const { c: outlet, side } = mouths[0],
    parents = new Map<IslandCell, IslandCell | undefined>([[outlet, undefined]]),
    steps = new Map([[outlet, 0]]),
    q = [outlet];
  for (const c of q) {
    const options = c.near
      .filter((n): n is IslandCell => !!n && members.has(n) && !parents.has(n))
      .sort((a, b) => degree(b) - degree(a) || random(a, 114) - random(b, 114));
    for (const n of options) {
      parents.set(n, c);
      steps.set(n, (steps.get(c) ?? 0) + 1);
      q.push(n);
    }
  }
  const length =
    headwater === 'tarn'
      ? 2
      : headwater === 'spring'
        ? Math.min(7, Math.ceil(land.length / 6))
        : land.length >= 22
          ? 4
          : land.length >= 12
            ? 3
            : 2;
  const source =
    land.length === 1
      ? outlet
      : land
          .filter((c) => c !== outlet)
          .sort((a, b) => {
            const score = (c) =>
              degree(c) * 0.37 +
              (c.wet || 0) -
              Math.abs((steps.get(c) ?? 0) - length) * 2 +
              (outlet.xy[1] - c.xy[1]) * 0.27 +
              random(c, 289) * 0.35;
            return score(b) - score(a);
          })[0];
  const course: IslandCell[] = [];
  for (let c: IslandCell | undefined = source; c; c = parents.get(c)) course.push(c);
  const stream = Object.assign(course, {
    outletSide: side,
    headwater,
    pond: ['spring', 'rill'].includes(headwater) ? [] : [source],
  });
  if (stream.pond.length && land.length >= 13) {
    const adjoining = source.near
      .filter((n): n is IslandCell => !!n && members.has(n) && !stream.includes(n))
      .sort((a, b) => degree(b) - degree(a));
    if (adjoining.length) {
      stream.pond.push(adjoining[0]);
      const corner = adjoining.find((c) => c.near.includes(adjoining[0]));
      if (land.length > 25 && corner) stream.pond.push(corner);
    }
  }
  for (const c of [...stream, ...stream.pond]) {
    c.terrain = 'isleWater';
    c.terrainLabel = stream.pond.includes(c)
      ? 'Sky lake'
      : c === source
        ? 'Hillside spring'
        : 'Island stream';
    c.claimable = false;
  }
  return stream;
}

export function plantIsland(land: IslandCell[], i: number, stream: ReturnType<typeof watershed>) {
  // Windward stands of native map trees leave open meadow around water.
  // Count the whole island when sizing stands, but leave settlement and cliff margins clear.
  const available = (c: IslandCell) => c.terrain === 'isleGrass' && !c.reserved && !c.verge;
  const dry = land.filter(available).sort((a, b) => a.xy[1] - b.xy[1]);
  if (land.length >= 7 && dry.length) {
    const waters = land.filter((c) => c.terrain === 'isleWater');
    const seep = stream && !stream.pond.length ? stream[0] : null;
    const score = (c) =>
      2 * c.wood -
      c.rock +
      0.65 * random(c, 661) +
      0.68 * c.near.filter((n) => n && dry.includes(n)).length +
      (seep && c.near.includes(seep) ? 7 : 0) +
      (i === 0 && c.near.some((n) => waters.includes(n)) ? 2.5 : 0) -
      0.22 * (c.xy[1] - dry[0].xy[1]);
    const seed = dry.slice().sort((a, b) => score(b) - score(a))[0];
    const stand = [seed],
      target = Math.max(2, Math.round(land.length * (i === 0 ? 0.14 : 0.19)));
    while (stand.length < target) {
      const options = [...new Set(stand.flatMap((c) => c.near))].filter(
        (c): c is IslandCell => !!c && dry.includes(c) && !stand.includes(c),
      );
      if (!options.length) break;
      const fit = (c) =>
        2 * c.near.filter((n) => stand.includes(n)).length +
        0.25 * score(c) -
        0.4 * Math.abs(c.xy[1] - seed.xy[1]) +
        random(c, 65);
      stand.push(options.sort((a, b) => fit(b) - fit(a))[0]);
    }
    for (const c of stand) {
      c.terrain = 'forest';
      c.terrainLabel = 'Island woodland';
    }
    if (i === 0) {
      const remote = dry.filter(
        (c) => c.terrain === 'isleGrass' && c.near.filter((n) => n && dry.includes(n)).length >= 3,
      );
      const reach = (c) =>
        Math.hypot((c.xy[0] - seed.xy[0]) * 0.9, c.xy[1] - seed.xy[1]) + random(c, 831) * 0.5;
      const far = remote.sort((a, b) => reach(b) - reach(a))[0];
      if (far) {
        const fringe = far.near
          .filter((n): n is IslandCell => !!n && remote.includes(n))
          .sort((a, b) => reach(a) - reach(b))
          .slice(0, 3);
        for (const c of [far, ...fringe]) {
          c.terrain = 'forest';
          c.terrainLabel = 'Leeward woodland';
        }
      }
    }
    // Rock rises behind the larger woods. Keep the open side of each
    // catchment available for bridges and for the stream's exit.
    if (i === 0 || (dry.length >= 6 && dry.some((c) => c.rock >= 1))) {
      const high = land.filter(
        (c) => available(c) && c.near.every((n) => n?.terrain !== 'isleWater'),
      );
      const shoulder = (c) =>
        2.5 * c.rock +
        c.near.filter((n) => n?.terrain === 'forest').length * 1.5 -
        0.54 * (c.xy[1] - dry[0].xy[1]) +
        random(c, 91) * 0.4;
      const peak = high
        .filter((c) => c.near.some((n) => n && high.includes(n)))
        .sort((a, b) => shoulder(b) - shoulder(a))[0];
      if (peak) {
        const spur = high
          .filter((c) => peak.near.includes(c))
          .sort((a, b) => shoulder(b) - shoulder(a))[0];
        const ridge = [peak, spur];
        for (const c of ridge) {
          c.terrain = 'ridge';
          c.terrainLabel = 'Island ridge';
          c.claimable = false;
        }
      }
    }
  }
}
