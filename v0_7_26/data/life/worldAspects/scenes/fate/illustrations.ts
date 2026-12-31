import type {
  WorldIllustration,
  WorldComposition,
} from '../../../../../types/worldSceneIllustration';
import {
  arc,
  aura,
  bezier,
  carry,
  center,
  clamp4,
  event,
  flow,
  gear,
  held,
  ice2,
  ink2,
  item2,
  landmark,
  mix2,
  off,
  oval2,
  paintProp,
  paintSprite,
  part,
  pitch2,
  pulse,
  random,
  relic,
  ribbon2,
  riftSite,
  rose,
  route,
  scatter,
  shadow,
  spark,
  SQRT3,
  standAt,
  story,
  tether,
  veil,
  warm,
} from '../shared/drawing';
import type { WorldSceneCell } from '../../../../../types/worldSceneSite';

interface GrovePlacement {
  x: number;
  y: number;
  width: number;
  height: number;
  seed: number;
  ownerKey: string;
}
interface Proposal extends GrovePlacement {
  priority: number;
}
const offsets = [
  [1, 0],
  [0.5, SQRT3 / 2],
  [-0.5, SQRT3 / 2],
  [-1, 0],
  [-0.5, -SQRT3 / 2],
  [0.5, -SQRT3 / 2],
];
const across = [
  [1, 0],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [0, -1],
  [1, -1],
];
function groveFringe(site) {
  const grove2 = center(site.feature),
    ground = center(site.cell),
    x = grove2[0] + (ground[0] - grove2[0]) * 0.45,
    z = grove2[1] + (ground[1] - grove2[1]) * 0.45;
  const norm = Math.hypot(ground[0] - grove2[0], ground[1] - grove2[1]) || 1;
  const dx = (ground[0] - grove2[0]) / norm,
    dz = (ground[1] - grove2[1]) / norm;
  return {
    ...site,
    x,
    z,
    root: [x - dx * 0.12, (z - dz * 0.12) * pitch2],
    project(f, l) {
      return [x + f * 0.63 + l * 0.088, z + l * 0.4 + f * 0.026];
    },
  };
}
const curseGear = (g, s) => {
  held(g, s, 2, 'needle', 0.027, -0.4);
  held(g, s, 1, 'pairedSeal', 0.018);
};
export const westRootsDuelArt: WorldIllustration = story({
  prepareSite: groveFringe,
  gear: curseGear,
  draw(g, s) {
    const h0 = s.hand(s.cast.hunter),
      h1 = s.hand(s.cast.rider),
      base2 = landmark(s.site, 'root');
    held(g, s, 1, 'pairedSeal', 0.018);
    held(g, s, 2, 'needle', 0.027, -0.4);
    const limbs = [h0, h1],
      cut = [s.v === 1 ? 7.26 : 6.4, s.v === 1 ? 6.51 : 7.31];
    for (let i = 0; i < 2; i++) {
      const u = s.at(0.84 + i * 0.37, 2.2 + i * 0.23),
        end2 = arc(base2, limbs[i], u, 0.035);
      const breakage = s.at(cut[i], cut[i] + 0.45);
      if (u > 0 && breakage < 1) {
        const elbow = off(mix2(base2, end2, 0.46), 0, -0.021 * (1 - s.at(2.4, 3.46)));
        bezier(
          g,
          base2,
          off(base2, -0.011, -0.017),
          elbow,
          mix2(elbow, end2, 0.5),
          '#b45e68',
          25e-4,
        );
        tether(
          g,
          mix2(elbow, end2, 0.5),
          mix2(end2, elbow, breakage),
          s.at(2.6, 3.5),
          '#e79585',
          18e-4,
        );
        paintProp(g, 'collar', end2, 0.013 * (1 - breakage));
      }
      scatter(
        g,
        off(base2, -0.01 + i * 0.012, -8e-3),
        part(s.p, cut[i], cut[i] + 0.62),
        rose,
        7,
        0.045,
      );
    }
    const knot2 = s.window(0.81, 1.6, 7.7, 8.33);
    if (knot2 > 0) {
      aura(g, base2, 0.018, '#c26e79', knot2);
      paintProp(g, 'knot', base2, 0.017 * knot2);
    }
  },
});
const recallGear = (g, s) => {
  held(g, s, 0, 'loom', 0.023);
  held(g, s, 1, 'tablet', 0.017);
};
export const westUnfallingSealArt: WorldIllustration = story({
  gear: recallGear,
  prepareSite: riftSite,
  draw(g, s) {
    const near = s.point('C'),
      rim2 = s.site.lip,
      edge3 = rim2 ? [rim2.x, rim2.z * pitch2] : near,
      deep = off(edge3, (rim2?.nx ?? 1) * 0.032, 0.074);
    const h = s.hand(s.cast.traveller),
      w = s.hand(s.cast.weaver),
      drop = s.at(1.55, 2.93),
      rescue3 = s.at(5.86, 7.83),
      aim = off(edge3, 7e-3, -0.011);
    const fall = (u) =>
      u < 0.43 ? arc(h, aim, u / 0.43, 0.022) : arc(aim, deep, (u - 0.43) / 0.57, -0.012);
    const slip = s.v === 1 ? 0.47 * s.window(4.17, 4.85, 5.28, 5.81) : 0,
      track = clamp4(drop * (1 - rescue3) - slip);
    let pos = fall(track);
    if (s.v === 2) {
      const catchByWeaver = s.window(6.62, 7.57, 7.91, 8.75);
      pos = arc(pos, w, catchByWeaver, 0.015);
    }
    if (s.v === 1) scatter(g, deep, part(s.p, 5.57, 6.02), rose, 5, 0.024);
    held(g, s, 0, 'loom', 0.023);
    relic(g, 'tablet', pos, 0.017, s.v * 0.36 + track * 2.25);
    if (s.p > 3.04 && s.p < 8.16) {
      const snag = s.at(3.1, 4.12),
        hook = mix2(w, pos, snag);
      tether(g, w, hook, s.at(4.37, 5.68), '#e1ad93', 21e-4);
      for (let i = 1; i <= 4; i++) {
        const reveal = s.window(4.36 + i * 0.13, 5.25 + i * 0.09, 7.15 + i * 0.11, 7.6 + i * 0.1);
        if (reveal > 0) {
          const ghost = fall(i / 5);
          g.save();
          g.globalAlpha *= 0.41 * reveal;
          relic(g, 'tablet', ghost, 0.015, i * 0.4);
          g.restore();
        }
      }
    }
    if (s.p > 5.85 && s.p < 7.84) aura(g, pos, 0.016, '#e7b19a', 0.7);
    if (s.p > 7.45 && s.p < 8.5) scatter(g, pos, part(s.p, 7.48, 8.42), warm, 6, 0.025);
  },
});
function riftEdge(s, depth, along = 0) {
  const r = s.site.lip;
  if (!r) return s.point('C');
  const d = Math.min(depth, (r.depth ?? 0.2) * 0.75);
  return [r.x + r.nx * d - r.nz * along, (r.z + r.nz * d + r.nx * along) * pitch2];
}
function neighbours(c, byKey) {
  return across.map(([dq, dr]) => byKey.get(`${c.q + dq},${c.r + dr}`));
}
function connectedGroves(cells, byKey) {
  const pending = new Set(cells);
  const groves: WorldSceneCell[][] = [];
  for (const c of cells) {
    if (!pending.delete(c)) continue;
    const grove2 = [c];
    for (const member of grove2) {
      for (const n of neighbours(member, byKey)) {
        if (pending.delete(n)) grove2.push(n);
      }
    }
    groves.push(grove2);
  }
  return groves;
}
function borderSegments(grove2, byKey) {
  const segments: number[][] = [];
  for (const c of grove2) {
    neighbours(c, byKey).forEach((n, side) => {
      if (n) return;
      const [ax, az] = offsets[side],
        [bx, bz] = offsets[(side + 1) % 6];
      segments.push([c.xy[0] + ax, c.xy[1] + az * pitch2, c.xy[0] + bx, c.xy[1] + bz * pitch2]);
    });
  }
  return segments;
}
function widthToBorder(x, y, ratio, segments, maxWidth) {
  let radius = maxWidth / 2;
  for (const [ax, ay, bx, by] of segments) {
    const x0 = ax - x,
      y0 = (ay - y) / ratio;
    const x1 = bx - x,
      y1 = (by - y) / ratio;
    if (
      Math.min(x0, x1) >= radius ||
      Math.max(x0, x1) <= -radius ||
      Math.min(y0, y1) >= radius ||
      Math.max(y0, y1) <= -radius
    )
      continue;
    radius = Math.min(
      radius,
      Math.max(Math.abs(x0), Math.abs(y0)),
      Math.max(Math.abs(x1), Math.abs(y1)),
    );
    for (const sign of [-1, 1]) {
      const a = x0 - sign * y0,
        b = x1 - sign * y1;
      if (a < 0 === b < 0) continue;
      radius = Math.min(radius, Math.abs(x0 + ((x1 - x0) * a) / (a - b)));
    }
  }
  return 2 * radius;
}
function clearingsFor(grove2, byKey) {
  const count = Math.floor(grove2.length / 54);
  const clearings: { x: number; y: number; radius: number }[] = [];
  const ranked = grove2
    .map((c) => ({ c, rank: neighbours(c, byKey).filter(Boolean).length + random(c, 902) }))
    .sort((a, b) => b.rank - a.rank);
  for (const { c } of ranked) {
    if (clearings.length === count) break;
    const x = c.xy[0] + (random(c, 903) - 0.5) * 0.82;
    const y = c.xy[1] + (random(c, 904) - 0.5) * 0.48;
    if (clearings.some((h) => Math.hypot(x - h.x, (y - h.y) / pitch2) < 3.6)) continue;
    clearings.push({ x, y, radius: 0.44 + 0.31 * random(c, 905) });
  }
  return clearings;
}
function collectPlacements(world, aspectForSeed) {
  const cells = world.cells
    .filter((c) => c.terrain === 'formation')
    .sort((a, b) => a.q - b.q || a.r - b.r);
  const byKey = new Map(cells.map((c) => [c.key, c]));
  const placements: GrovePlacement[] = [];
  for (const grove2 of connectedGroves(cells, byKey)) {
    const borders = borderSegments(grove2, byKey),
      clearings = clearingsFor(grove2, byKey);
    const proposals: Proposal[] = [];
    for (const c of grove2) {
      for (let i = 0; i < 70; i++) {
        const salt = 1e3 + i * 7;
        const dx = random(c, salt) * 2 - 1,
          dz = (random(c, salt + 1) - 0.5) * Math.sqrt(3);
        if (Math.abs(dx) + Math.abs(dz) / Math.sqrt(3) > 1) continue;
        const x = c.xy[0] + dx,
          y = c.xy[1] + dz * pitch2;
        const seed = random(c, salt + 5);
        const ratio = aspectForSeed(seed);
        let width = widthToBorder(x, y, ratio, borders, 1.22 + 0.62 * random(c, salt + 3)) * 0.98;
        for (const opening2 of clearings) {
          const ox = x - opening2.x,
            oy = (y - opening2.y) / pitch2,
            heading = Math.atan2(oy, ox);
          const gap =
            Math.hypot(ox, oy * 1.32 + ox * 0.24) -
            opening2.radius *
              (0.82 + 0.23 * Math.cos(3 * heading + 0.45) + 0.1 * Math.sin(2 * heading));
          width = Math.min(width, (2 * gap) / Math.hypot(1, ratio / pitch2));
        }
        if (width < 0.49) continue;
        const priority = random(c, salt + 4) + 0.68 * width;
        proposals.push({ x, y, width, height: width * ratio, seed, ownerKey: c.key, priority });
      }
    }
    const accepted: Proposal[] = [];
    for (const p of proposals.sort((a, b) => b.priority - a.priority)) {
      const crowded = accepted.some((n) => {
        const dx = (p.x - n.x) / ((p.width + n.width) * 0.5);
        const dy = (p.y - n.y) / ((p.height + n.height) * 0.5);
        return dx * dx + dy * dy < 0.54 ** 2;
      });
      if (!crowded) accepted.push(p);
    }
    for (const { x, y, width, height, seed, ownerKey } of accepted)
      placements.push({ x, y, width, height, seed, ownerKey });
  }
  return placements.sort((a, b) => a.y + a.height / 2 - (b.y + b.height / 2) || a.x - b.x);
}
const silkSurvey = new WeakMap();
const fringes = new WeakMap();
function silkFoot(host, tree, world) {
  let features = silkSurvey.get(world);
  if (!features) {
    const palette2 = [4, 5, 2, 7, 3, 1, 4, 5, 2, 7, 3, 4, 5, 0, 6],
      ratios = [
        435 / 497,
        470 / 444,
        456 / 476,
        412 / 476,
        394 / 491,
        412 / 459,
        443 / 397,
        425 / 497,
      ];
    const view = {
      cells: world.cells
        .filter((c) => c.terrain === 'fateThorn')
        .map((c) => ({ ...c, terrain: 'formation' })),
    };
    features = new Map();
    for (const placement of collectPlacements(
      view,
      (n) => ratios[palette2[Math.floor(n * palette2.length)]],
    )) {
      const entries = features.get(placement.ownerKey) ?? [];
      entries.push(placement);
      features.set(placement.ownerKey, entries);
    }
    silkSurvey.set(world, features);
  }
  if (!fringes.has(host)) fringes.set(host, new WeakMap());
  const cache = fringes.get(host);
  if (cache.has(tree)) return !!cache.get(tree);
  const around = [tree, ...tree.near.filter((n) => n?.terrain === 'fateThorn')].flatMap(
    (n) => features.get(n.key) ?? [],
  );
  let best,
    dist = Infinity;
  for (const p of features.get(tree.key) ?? []) {
    const foot = off([p.x, p.y], 0, p.height * 0.48),
      dx = host.xy[0] - foot[0],
      dy = host.xy[1] - foot[1],
      d = Math.hypot(dx, dy) || 1;
    if (dy < -0.08) continue;
    for (const advance of [0.08, 0.16, 0.24, 0.32, 0.42]) {
      const clearing = off(foot, (dx / d) * advance, 0.113 + Math.max(0, dy / d) * advance);
      if (
        around.some(
          (q) =>
            Math.abs(q.x - clearing[0]) < q.width * 0.52 + 0.19 &&
            q.y + q.height * 0.53 > clearing[1] - 0.104 &&
            q.y - q.height * 0.53 < clearing[1] + 0.062,
        )
      )
        continue;
      const rank = d + 1.5 * advance;
      if (rank < dist) {
        best = { foot, root: off(foot, 0, -Math.min(0.05, p.height * 0.09)), clearing };
        dist = rank;
      }
      break;
    }
  }
  cache.set(tree, best ?? null);
  return !!best;
}
function stageAtSilk(site) {
  const { root, foot, clearing } = fringes.get(site.cell).get(site.feature),
    x = clearing[0],
    z = clearing[1] / pitch2;
  return {
    ...site,
    x,
    z,
    root,
    foot,
    project(f, l) {
      return [x + 0.49 * f + 0.051 * l, z + 0.23 * l + 0.034 * f];
    },
  };
}
function fate(land2, extras) {
  return event(
    land2,
    land2 === 'fateThorn' ? { ...extras, acceptSite: silkFoot, prepareSite: stageAtSilk } : extras,
  );
}
export const westRedThreadProcessionArt: WorldIllustration = fate('fateThorn', {
  gear: gear([2, 'quill', 0.023], [1, 'crest', 0.016, 'out']),
  draw(g, s) {
    const root = landmark(s.site, 'root'),
      a = s.hand(s.cast.rider),
      b = s.hand(s.cast.weaver),
      c = s.hand(s.cast.elder),
      w = s.window(0.73, 1.76, 6.55, 7.32);
    carry(g, s, 2, 'quill', 0.023);
    if (w > 1e-3) {
      g.save();
      g.globalAlpha *= w;
      const take2 = s.at(1.23, 2.09),
        release = s.at(5.4, 6.63),
        p = mix2(root, a, take2),
        q = mix2(root, b, take2);
      const k = off(
          mix2(p, q, 0.51),
          0,
          (3e-3 + 0.018 * (1 - s.at(2.35, 4.22))) * Math.cos(s.t * 1.13),
        ),
        knot2 = mix2(k, b, release);
      ribbon2(g, p, knot2, s.t * 0.84, '#efaf96', 26e-4);
      ribbon2(g, knot2, q, s.t * 0.84 + 2, '#e18f86', 27e-4);
      if (release < 1) ribbon2(g, root, knot2, s.t * 0.71, '#b77572', 19e-4);
      for (let i = 0; i < 3; i++) {
        const u = (s.t * 0.47 + i / 3) % 1;
        spark(g, mix2(p, knot2, u), '#dcb493', 23e-4);
      }
      if (s.p > 4.65 && s.p < 6.27) ribbon2(g, c, knot2, s.t, warm, 15e-4);
      g.restore();
    }
    const seed = route(s, root, [5.43, 6.39, mix2(a, b, 0.51), 0.019], [6.42, 7.14, b, 9e-3]);
    item2(g, 'crest', seed, 0.016, 0, s.at(5.46, 6.3));
  },
});
export const westSecondPanArt: WorldIllustration = fate('fateChasm', {
  gear: gear([0, 'balance', 0.027], [1, 'key', 0.017], [1, 'jade', 0.015, 'in']),
  draw(g, s) {
    const lip = riftEdge(s, -0.018),
      gap = riftEdge(s, 0.065),
      h = s.hand(s.cast.sage),
      b = s.hand(s.cast.scribe);
    const stand = route(s, h, [0.68, 1.68, lip, 0.012], [7.05, 8.29, h, 0.018]),
      tilt = 0.018 * s.window(2.67, 3.47, 5.03, 6.17),
      l = off(stand, -0.029, -0.024 + tilt),
      r = off(stand, 0.029, -0.024 - tilt);
    item2(g, 'balance', stand, 0.027);
    const active = s.window(1.3, 1.92, 6.64, 7.29);
    if (active) {
      g.save();
      g.globalAlpha *= active;
      paintSprite(
        g,
        'flute',
        off(stand, 0, -0.024),
        Math.hypot(0.058, tilt * 2) * 0.74,
        0.785 - Math.atan2(tilt, 0.029),
      );
      for (const q of [l, r]) paintSprite(g, 'basket', off(q, 0, 0.011), 0.041, 0, 0.02);
      g.restore();
    }
    const gem = route(
      s,
      b,
      [1.56, 2.32, off(l, 0, 0.015), 0.025],
      [4.42, 5.53, off(gap, [0.02, -0.016, 0][s.v], 0.051), -0.025],
    );
    item2(g, 'jade', gem, 0.015, -0.4 * s.at(4.42, 5.53), 1 - s.at(5.04, 5.53));
    const key2 = route(
      s,
      b,
      [2.32, 2.86, off(r, 0, 0.015), 0.027],
      [3.75, 4.31, off(r, 0.013, -0.012), 0.021],
      [5.13, 6.32, b, 0.039],
    );
    item2(g, 'key', key2, 0.017);
    scatter(g, gap, part(s.p, 4.91, 5.78), rose, 6, 0.043);
  },
});
export const westYearsInTheFruitArt: WorldIllustration = fate('fateThorn', {
  gear: gear([0, 'fork', 0.024], [1, 'quill', 0.024], [1, 'egg', 0.013, 'out']),
  draw(g, s) {
    const branch = landmark(s.site, 'root'),
      h = s.hand(s.cast.calligrapher),
      blade3 = s.hand(s.cast.elder);
    carry(g, s, 0, 'fork', 0.024);
    carry(g, s, 1, 'quill', 0.024);
    const q = route(
      s,
      branch,
      [1.65, 2.33, off(branch, 0.044, 0.026), 0.041],
      [4.23, 5.24, off(branch, -0.027, 0.027), 0.034],
      [6.02, 7.12, h, 0.031],
    );
    const active = s.at(0.79, 1.4),
      ripe = s.at(1.48, 2.14) * (1 - s.at(3.39, 3.96)),
      dead = s.at(3.39, 3.96) * (1 - s.at(5.04, 5.86)),
      seed = active * (1 - ripe) * (1 - dead);
    item2(g, 'egg', q, 0.013, 0, seed);
    item2(g, 'lotus', q, 0.025, 0, ripe);
    item2(g, 'bones', q, 0.025, 0.3, dead);
    for (const [t, col] of [
      [1.8, warm],
      [3.69, rose],
      [5.36, ice2],
    ] satisfies [number, string][]) {
      pulse(g, q, part(s.p, t, t + 0.63), col, 0.035);
    }
    if (s.p > 4.05 && s.p < 6.21) {
      const a = [h, blade3, h][s.v];
      ribbon2(g, a, q, s.t * 1.5, '#d2a6aa', 16e-4);
    }
  },
});
function strike(g: WorldComposition, from, to, power, col) {
  if (power < 1e-3) return;
  const ps = [from];
  for (let i = 1; i < 7; i++)
    ps.push(off(mix2(from, to, i / 7), Math.sin(i * 6.31 + 1.5 * i) * 0.013, 0));
  ps.push(to);
  g.save();
  g.globalAlpha *= power;
  ink2(g, ps, col, 5e-3);
  ink2(g, ps, '#f7e9bf', 14e-4);
  g.restore();
}
export const westThunderAlreadyWrittenArt: WorldIllustration = fate('fateChasm', {
  gear: gear([1, 'quill', 0.024], [0, 'meteor', 0.015, 'out']),
  draw(g, s) {
    const lip = riftEdge(s, 0.01),
      hole = riftEdge(s, 0.085),
      target = s.point('J'),
      above = off(target, [-0.062, 0.022, 0.078][s.v], -0.19),
      h = s.hand(s.cast.rider);
    carry(g, s, 1, 'quill', 0.024);
    const trace = s.window(0.81, 1.56, 4.57, 5.57);
    if (trace) {
      g.save();
      g.globalAlpha *= trace * 0.7;
      flow(g, [lip, off(target, -0.019, -6e-3), target], s.at(0.83, 1.79), '#dc9286');
      oval2(g, target, 0.027, 0.01, null, rose, 17e-4);
      g.restore();
    }
    strike(g, above, target, s.window(2.17, 2.25, 2.34, 2.52) * 0.32, '#d2a7af');
    strike(g, above, target, s.window(5, 5.07, 5.18, 5.44), '#dfb6cb');
    scatter(g, target, part(s.p, 5.02, 5.83), warm, 11, 0.057);
    const pebble = route(
      s,
      target,
      [5.64, 6.4, off(hole, 0, -0.017), 0.045],
      [6.61, 7.6, h, 0.028],
    );
    item2(g, 'meteor', pebble, 0.015, 0, s.at(5.36, 5.89));
  },
});
export const westShadowTollArt: WorldIllustration = fate('fateChasm', {
  gear: gear([0, 'wing', 0.016]),
  stage(a, s) {
    const hole = riftEdge(s, 0.044),
      lip = riftEdge(s, -0.025),
      dry = s.point('A'),
      place = route(
        s,
        hole,
        [1.62, 2.54, lip, 0.012],
        [2.84, 3.89, dry, 0.018],
        [4.12, 4.77, lip, 0.019],
        [5.2, 5.99, dry, 0.011],
        [6.48, 7.6, hole, 0.014],
      );
    veil(a[2], s.window(1.55, 2.24, 7.2, 7.74));
    standAt(s, 2, place);
    a[2].noGroundShadow = true;
  },
  draw(g, s) {
    const hole = riftEdge(s, 0.044),
      foot = s.foot(s.cast.beast),
      w = s.window(1.73, 2.35, 7.26, 7.7),
      shadow2 = route(s, hole, [4.98, 6.11, foot, 6e-3]);
    carry(g, s, 0, 'wing', 0.016);
    if (w) {
      g.save();
      g.globalAlpha *= w;
      shadow(g, shadow2, 0.04, 0.012, 0.59);
      const stiff = s.window(2.56, 3.31, 5.59, 6.25);
      if (stiff) {
        g.globalAlpha *= stiff;
        ribbon2(g, foot, shadow2, s.t * 1.47, '#c08896', 21e-4);
      }
      g.restore();
    }
    for (const at3 of [1.54, 4.4, 6.05, 7.54])
      pulse(g, hole, part(s.p, at3, at3 + 0.64), rose, 0.036);
  },
});
export const westAncestralCrossingArt: WorldIllustration = fate('fateChasm', {
  gear(g, s) {
    carry(g, s, 0, 'bones', 0.022);
    held(g, s, 1, 'lantern', 0.025);
  },
  stage(a, s) {
    const soil = riftEdge(s, -0.069),
      near = riftEdge(s, 0.015),
      far = riftEdge(s, 0.13, [-0.042, 4e-3, 0.046][s.v]),
      w = s.window(2.27, 3.15, 6.79, 7.48);
    veil(a[2], w * 0.74);
    const q = route(s, soil, [3.33, 4.32, near, 0.011], [4.71, 6.76, far, 0.03]);
    standAt(s, 2, q);
    a[2].noGroundShadow = true;
  },
  draw(g, s) {
    const ground = riftEdge(s, -0.069),
      far = riftEdge(s, 0.13, [-0.042, 4e-3, 0.046][s.v]),
      a = s.hand(s.cast.traveller),
      b = s.hand(s.cast.sage),
      soul = s.foot(s.cast.elder);
    const incense2 = route(s, a, [0.6, 1.42, ground, 0.014], [6.94, 7.85, a, 0.014]),
      lamp = route(
        s,
        b,
        [2.13, 3.27, off(ground, 0.012, -0.046), 0.027],
        [3.8, 6.45, off(far, 0, -0.058), 0.02],
        [6.83, 7.85, b, 0.054],
      );
    item2(g, 'bones', incense2, 0.022);
    relic(g, 'lantern', lamp, 0.025);
    const l = s.window(1.53, 2.32, 7.2, 7.88);
    aura(g, lamp, 0.026, '#e6bc8a', l);
    if (l > 0) {
      g.save();
      g.globalAlpha *= l * 0.64;
      bezier(g, ground, off(ground, 0.023, -0.016), off(far, -0.023, 0.013), far, '#c89b99', 21e-4);
      g.restore();
    }
    if (s.p > 2.3 && s.p < 7.27) spark(g, off(soul, 0, -0.018), rose, 24e-4);
  },
});
export const westDebtInThePuppetHeartArt: WorldIllustration = fate('fateThorn', {
  gear: gear([1, 'puppet', 0.024], [2, 'heart', 0.016]),
  draw(g, s) {
    const root = landmark(s.site, 'root'),
      wrist = s.hand(s.cast.rider),
      smith = s.hand(s.cast.forgemaster),
      mender = s.hand(s.cast.weaver),
      table = off(s.site.foot, 0.015, 0.014);
    const doll = route(s, smith, [2.61, 3.68, table, 0.01], [6.36, 7.56, smith, 0.015]),
      heart = route(s, mender, [3.23, 4.49, doll, 0.031], [6.01, 7.1, mender, 0.016]);
    item2(g, 'puppet', doll, 0.024);
    item2(g, 'heart', heart, 0.016);
    const lash = s.window(0.77, 1.68, 3.32, 4.05);
    if (lash) {
      g.save();
      g.globalAlpha *= lash;
      const tip = arc(root, wrist, s.at(0.88, 1.64), 0.021);
      ribbon2(g, root, tip, s.t * 1.25, rose, 22e-4);
      g.restore();
    }
    const illness = s.window(1.53, 2.12, 5.46, 6.12),
      q = route(s, wrist, [4.33, 5.62, heart, 0.016]);
    aura(g, q, 0.02, '#d66d78', illness);
    for (let i = 0; i < 4; i++) {
      const t = 3.97 + i * 0.27,
        u = part(s.p, t, t + 0.78);
      if (u > 0 && u < 1) spark(g, arc(wrist, heart, u, 0.02 * (i === s.v ? 2 : 1)), rose, 3e-3);
    }
    scatter(g, heart, part(s.p, 5.54, 6.22), warm, 7, 0.036);
  },
});
export const westUnwovenArrowArt: WorldIllustration = fate('fateThorn', {
  gear: gear([0, 'bow', 0.033], [1, 'quill', 0.023]),
  draw(g, s) {
    const tree = landmark(s.site, 'root'),
      archer = s.hand(s.cast.hunter),
      silk = s.hand(s.cast.weaver),
      pin = off(tree, [0.016, -0.016, 0][s.v], 4e-3);
    carry(g, s, 0, 'bow', 0.033);
    carry(g, s, 1, 'quill', 0.023);
    const air2 = off(mix2(tree, archer, 0.4), 0, -0.043),
      arrow3 = route(
        s,
        archer,
        [1.72, 2.37, air2, 4e-3],
        [5.14, 6.24, pin, 0.018],
        [6.41, 7.65, archer, 0.027],
      );
    const flight3 = s.window(1.3, 1.64, 7.4, 7.74),
      unwind = s.window(2.31, 3.69, 4.44, 5.49);
    if (flight3) {
      g.save();
      g.globalAlpha *= flight3;
      g.save();
      g.globalAlpha *= 1 - unwind;
      paintProp(
        g,
        'arrow',
        arrow3,
        0.027,
        Math.atan2(tree[1] - archer[1], tree[0] - archer[0]) - 2.356,
      );
      g.restore();
      g.globalAlpha *= unwind;
      for (let i = 0; i < 3; i++) {
        const lift = unwind * (i - 1) * 0.017,
          q = off(arrow3, 0, lift),
          end2 = off(arrow3, 0.024, lift * (0.4 + 0.21 * i));
        bezier(
          g,
          q,
          off(q, 8e-3, -0.012 * unwind),
          off(end2, -8e-3, 0.012 * unwind),
          end2,
          ['#b98864', '#caa57a', '#92866d'][i],
          18e-4,
        );
      }
      if (unwind > 0) {
        g.globalAlpha *= unwind;
        ribbon2(g, silk, air2, s.t * 0.9, '#e5b59b', 19e-4);
        ribbon2(g, tree, air2, s.t * 0.9 + 0.9, '#bd8d87', 18e-4);
      }
      g.restore();
    }
    pulse(g, air2, part(s.p, 2.26, 2.94), rose, 0.039);
    scatter(g, pin, part(s.p, 6.1, 6.68), warm, 6, 0.026);
  },
});
