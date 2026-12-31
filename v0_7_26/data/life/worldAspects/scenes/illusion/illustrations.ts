import type {
  WorldIllustration,
  WorldComposition,
} from '../../../../../types/worldSceneIllustration';
import {
  arc,
  aura,
  bezier,
  carry,
  clamp4,
  event,
  gear,
  held,
  ice2,
  ink2,
  item2,
  landmark,
  lavender,
  mix2,
  off,
  paintProp,
  part,
  pitch2,
  pulse,
  relic,
  ribbon2,
  rose,
  route,
  scatter,
  shadow,
  slit,
  spark,
  standAt,
  story,
  tau,
  tether,
  veil,
  warm,
} from '../shared/drawing';

interface CrystalRoot {
  dx: number;
  dy: number;
  x: number;
  y: number;
  kind: number;
  size: number;
  flip: boolean;
}
function shade(g: WorldComposition, p, w = 0.016) {
  shadow(g, p, w * 2, w * 0.54, 0.38);
}
const mirrorGear = (g, s) => {
  held(g, s, 1, 'tideMirror', 0.023);
  held(g, s, 0, 'sword', 0.046, -0.6);
};
export const westStolenReflectionArt: WorldIllustration = story({
  gear: mirrorGear,
  stage(a, s) {
    const twin3 = a[2],
      gate2 = s.point('I'),
      u = s.window(1.26, 2.28, 8.15, 8.9);
    veil(twin3, u * 0.83);
    twin3.size = 0.91 + 0.09 * u;
    if (s.p < 2.26) standAt(s, 2, off(gate2, 0, -5e-3), 1 - s.at(1.72, 2.26));
    if (s.p > 7.87) standAt(s, 2, gate2, s.at(7.87, 8.67));
  },
  terrain(g, s) {
    slit(g, off(s.point('I'), 0, -0.034), s.window(0.86, 1.63, 8.4, 9.04), 0.06, '#aeccd9', 0.78);
  },
  draw(g, s) {
    const gate2 = s.point('I'),
      h = s.hand(s.cast.rider),
      copy = s.hand(s.cast.riderOther),
      sage = s.hand(s.cast.sage),
      glass = mix2(
        arc(sage, off(gate2, 8e-3, 1e-3), s.at(0.43, 1.29), 0.022),
        sage,
        s.at(8.36, 9.38),
      );
    relic(g, 'tideMirror', glass, 0.023);
    const stolen = s.at(2.57, 3.44) * (1 - s.at(7.56, 8.62)),
      sword3 = arc(h, copy, stolen, 0.029);
    relic(g, 'sword', sword3, 0.046, -0.55 + 0.96 * stolen);
    if (s.p > 2.47 && s.p < 3.68) scatter(g, sword3, part(s.p, 2.55, 3.66), ice2, 8, 0.047);
    if (s.p > 5.03 && s.p < 8.75) {
      const pulled = s.at(6.08, 6.73),
        beam = mix2(glass, off(s.foot(s.cast.riderOther), 0, -0.025), pulled);
      tether(g, glass, beam, 0.96, '#a5c2cd', 14e-4);
      if (s.p > 7.64) scatter(g, beam, part(s.p, 7.64, 8.37), lavender, 7, 0.041);
    }
  },
});
const lanternGear = (g, s) => {
  held(g, s, 0, 'lantern', 0.026);
  held(g, s, 1, 'glass', 0.02);
};
export const westWeightlessLanternsArt: WorldIllustration = story({
  gear: lanternGear,
  draw(g, s) {
    const a = s.hand(s.cast.invoker),
      b = s.hand(s.cast.scout),
      base2 = s.point('C'),
      reveal = s.window(1.5, 2.18, 8.1, 8.96),
      pick2 = s.v;
    const seats = [s.point('J'), s.point('N'), s.point('R')],
      q: number[][] = [];
    for (let i = 0; i < 3; i++) {
      const floor = off(seats[i], 0, -5e-3),
        swap = s.at(4.66, 6.04),
        dest = arc(floor, seats[(i + 1) % 3], swap, 0.025 * i);
      shade(g, i === pick2 ? dest : base2, i === pick2 ? 0.012 * reveal : 0);
      q.push(off(dest, 0, -0.054 - 6e-3 * Math.sin(s.t * 1.22 + i)));
    }
    const up = s.at(0.52, 1.55);
    let real = arc(a, off(base2, 0, -0.058), up, 0.014);
    real = arc(real, q[pick2], s.at(1.48, 2.51), 0.013);
    real = arc(real, a, s.at(7.78, 9.06), 0.046);
    const lantern = (p, heat2) => {
      aura(g, p, 0.024, '#dca96d', heat2);
      relic(g, 'lantern', p, 0.027);
    };
    lantern(real, 0.65 * up);
    for (let j = 1; j < 3; j++) {
      const i = (pick2 + j) % 3,
        hit = j === 1 ? 4.43 : 6.43,
        amount = s.at(1.52, 2.26) * (1 - s.at(hit, hit + 0.2));
      if (amount > 1e-3) {
        g.save();
        g.globalAlpha *= amount * 0.9;
        lantern(mix2(real, q[i], s.at(1.53, 2.38)), 0.4);
        g.restore();
      }
      scatter(g, q[i], part(s.p, hit, hit + 0.58), lavender, 9, 0.049);
    }
    relic(g, 'glass', b, 0.02);
    if (s.p > 3.2 && s.p < 7.72) {
      const target = q[(pick2 + (s.p < 5 ? 1 : 2)) % 3],
        phase = s.p < 5 ? s.window(3.2, 3.89, 4.35, 4.64) : s.window(5.43, 5.95, 6.38, 6.72);
      if (phase > 0) {
        g.save();
        g.globalAlpha *= phase;
        tether(g, b, target, 1, '#c3d6d6', 17e-4);
        g.restore();
      }
    }
  },
});
const images = [
  { naturalWidth: 175, naturalHeight: 530 },
  { naturalWidth: 291, naturalHeight: 530 },
  { naturalWidth: 254, naturalHeight: 472 },
  { naturalWidth: 480, naturalHeight: 434 },
  { naturalWidth: 480, naturalHeight: 356 },
  { naturalWidth: 480, naturalHeight: 441 },
  { naturalWidth: 480, naturalHeight: 457 },
  { naturalWidth: 442, naturalHeight: 530 },
  { naturalWidth: 277, naturalHeight: 455 },
  { naturalWidth: 420, naturalHeight: 530 },
  { naturalWidth: 425, naturalHeight: 530 },
];
const clumpCache = new WeakMap();
const pitch3 = 56.32 / 49.65 / Math.sqrt(3);
function hash(q, r, salt) {
  let v = Math.imul(q + 113, 73856093) ^ Math.imul(r - 47, 19349663) ^ Math.imul(salt, 83492791);
  v = Math.imul(v ^ (v >>> 16), 2246822519);
  return ((v ^ (v >>> 13)) >>> 0) / 4294967296;
}
const smooth = (x) => x * x * (3 - 2 * x);
const blend2 = (a, b, f) => a + (b - a) * f;
function deposit(x, y, salt) {
  const q = Math.floor(x),
    r = Math.floor(y);
  const u = smooth(x - q),
    v = smooth(y - r);
  return blend2(
    blend2(hash(q, r, salt), hash(q + 1, r, salt), u),
    blend2(hash(q, r + 1, salt), hash(q + 1, r + 1, salt), u),
    v,
  );
}
function localRoots(c, xy, neighbors) {
  const rnd = (s) => hash(c.q, c.r, s);
  const [x, y] = xy;
  const flatY = y / pitch3;
  const nearby = neighbors.filter((n) => n?.terrain === 'crystal');
  const pocket = deposit(x * 0.33 + Math.sin(flatY * 0.37) * 0.31, flatY * 0.38, 81);
  const dense = 0.76 * pocket + 0.24 * deposit(x * 0.79, flatY * 0.71, 117);
  const density = Math.max(0, (dense - 0.2) / 0.59);
  const core2 = smooth(Math.min(1, Math.max(0, (dense - 0.43) / 0.29)));
  const count = Math.min(
    12,
    Math.max(
      1,
      Math.round(
        0.62 +
          density * (1.9 + 0.27 * nearby.length) +
          core2 * (2.9 + 0.6 * nearby.length) +
          rnd(17) * 0.9,
      ),
    ),
  );
  const roots: CrystalRoot[] = [];
  const nurseX = (rnd(95) - 0.5) * 0.94;
  const nurseY = (rnd(96) - 0.5) * 0.76;
  const gain = 0.83 + density * 0.3 + core2 * 0.15;
  for (let i = 0; i < count; i++) {
    let best,
      score2 = -Infinity;
    for (let attempt = 0; attempt < 9; attempt++) {
      const seed = 500 + i * 103 + attempt * 7;
      const dx2 = (rnd(seed) * 2 - 1) * 0.94;
      const dy2 = (rnd(seed + 1) * 2 - 1) * 0.84;
      if (Math.abs(dx2) + Math.abs(dy2) / Math.sqrt(3) > 0.95) continue;
      const sep = roots.reduce(
        (gap, other) => Math.min(gap, Math.hypot(dx2 - other.dx, dy2 - other.dy)),
        1,
      );
      const rank = Math.min(0.37, sep) + rnd(seed + 2) * 0.085;
      if (rank > score2) {
        best = { dx: dx2, dy: dy2 };
        score2 = rank;
      }
      if (sep > 0.33) break;
    }
    if (!best || score2 < 0.2) continue;
    const pull = nearby.length > 1 && rnd(72 + i) < 0.77 ? 0.24 + 0.27 * rnd(731 + i) : 0;
    const dx = blend2(best.dx, nurseX, pull),
      dy = blend2(best.dy, nurseY, pull);
    const edge3 = Math.hypot(dx * 0.95, dy);
    const sun = 0.68 + 0.38 * rnd(3380 + i);
    const tall = (i === 0 && dense > 0.48 && rnd(112) > 0.42) || rnd(2250 + i) > 0.86;
    const family = Math.floor(deposit((x + dx) * 0.26, (flatY + dy) * 0.3, 832) * 3);
    const groups = tall
      ? [
          [0, 1, 2, 7, 10],
          [0, 2, 7, 8, 10],
          [0, 1, 2, 8, 10],
        ]
      : [
          [0, 2, 4, 4, 5, 6, 10],
          [0, 2, 3, 4, 7, 8, 10],
          [0, 1, 4, 7, 8, 9, 10],
        ];
    const group = groups[Math.min(2, family)];
    let index = Math.floor(rnd(1211 + i) * group.length);
    for (let k = 0; k < group.length - 1; k++) {
      if (
        !roots.some(
          (other) => other.kind === group[index] && Math.hypot(dx - other.dx, dy - other.dy) < 0.72,
        )
      )
        break;
      index = (index + 1) % group.length;
    }
    const kind = group[index];
    const size =
      (tall ? 0.71 + 0.32 * rnd(427 + i) : 0.4 + 0.34 * rnd(650 + i)) *
      gain *
      sun *
      (1 - edge3 * 0.1) *
      (c.lowShelf ? 0.81 : 1) *
      ([3, 6, 9].includes(kind) ? 0.69 : 1);
    roots.push({ dx, dy, x: x + dx, y: y + dy * pitch3, kind, size, flip: rnd(2017 + i) > 0.5 });
  }
  const children: CrystalRoot[] = [];
  for (let i = 0; i < roots.length; i++) {
    const root = roots[i];
    if (rnd(3800 + i) > 0.15 + density * 0.32 || root.size < 0.45) continue;
    const angle = rnd(4100 + i) * Math.PI * 2;
    const dist = 0.13 + 0.22 * rnd(4200 + i);
    const dx = root.dx + Math.cos(angle) * dist,
      dy = root.dy + Math.sin(angle) * dist;
    if (Math.abs(dx) + Math.abs(dy) / Math.sqrt(3) > 0.98 || Math.abs(dy) > 0.83) continue;
    const small = [0, 2, 3, 4, 5, 6, 8, 9, 10];
    children.push({
      dx,
      dy,
      x: x + dx,
      y: y + dy * pitch3,
      kind: small[Math.floor(rnd(4300 + i) * small.length)],
      size: root.size * (0.43 + 0.25 * rnd(4700 + i)),
      flip: rnd(4900 + i) > 0.5,
    });
  }
  return [...roots, ...children];
}
function makeClump(root) {
  const { x, y, kind, size } = root;
  const image = images[kind];
  const ratio = image.naturalWidth ? image.naturalWidth / image.naturalHeight : 0.88;
  const width = size * Math.min(1, ratio),
    height = width / ratio;
  return { x, y, width, height };
}
function crystalClumps(cell, xy, neighbors = []) {
  if (!clumpCache.has(cell)) {
    const roots = localRoots(cell, xy, neighbors);
    if (cell.farShore) {
      for (const root of roots) {
        const bank = cell.farShore(root.x);
        const gap = bank - root.y;
        if (!Number.isFinite(gap) || gap <= 0 || gap >= 1.45) continue;
        const advance = Math.max(0, Math.min(1, 0.5 + (root.y - xy[1]) * 1.8));
        root.y += Math.min(0.68, gap * (0.22 + 0.7 * advance));
      }
    }
    clumpCache.set(cell, roots.map(makeClump));
  }
  return clumpCache.get(cell);
}
const prepared = new WeakMap();
function terrainContact(cell, target, world) {
  if (!prepared.has(cell)) prepared.set(cell, new WeakMap());
  const map = prepared.get(cell);
  if (map.has(target)) return !!map.get(target);
  const host = cell.xy;
  let here,
    face2,
    near = Infinity;
  if (target.terrain === 'crystal') {
    const colony = [target, ...target.near.filter((t) => t?.terrain === 'crystal')].flatMap((t) =>
      crystalClumps(t, t.xy, t.near),
    );
    for (const c of crystalClumps(target, target.xy, target.near)) {
      if (host[1] < c.y - 0.22) continue;
      const blocked = colony.some(
        (other) =>
          other !== c &&
          Math.abs(other.x - c.x) < other.width * 0.46 + 0.16 &&
          other.y > c.y + 0.06 &&
          other.y - other.height * 0.9 < c.y + 0.2,
      );
      if (blocked) continue;
      const base2 = [c.x, c.y],
        d = Math.hypot(base2[0] - host[0], base2[1] - host[1]);
      if (d < near) {
        near = d;
        here = base2;
        face2 = off(base2, Math.min(0.066, c.width * 0.21), -Math.min(0.068, c.height * 0.25));
      }
    }
  } else {
    const basin = world.mirrors?.find((s) => s.cells.includes(target));
    for (const loop of basin?.loops ?? []) {
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i],
          b = loop[(i + 1) % loop.length],
          dx2 = b[0] - a[0],
          dy2 = b[1] - a[1],
          f = clamp4(
            ((host[0] - a[0]) * dx2 + (host[1] - a[1]) * dy2) / (dx2 * dx2 + dy2 * dy2 || 1),
          ),
          q = mix2(a, b, f),
          d = Math.hypot(q[0] - host[0], q[1] - host[1]);
        if (d < near) {
          here = q;
          near = d;
        }
      }
    }
  }
  if (!here) {
    map.set(target, null);
    return false;
  }
  const dx = host[0] - here[0],
    dy = host[1] - here[1],
    n = Math.hypot(dx, dy) || 1;
  const dir = [dx / n, dy / n],
    inside = off(here, -dir[0] * 0.068, -dir[1] * 0.068);
  map.set(target, { root: here, face: face2 ?? inside, inside, dir });
  return true;
}
function mirrorGround(s) {
  const { root, face: face2, inside, dir } = prepared.get(s.cell).get(s.feature),
    [nx, ny] = dir;
  const isCrystal = s.feature.terrain === 'crystal',
    x = root[0] + nx * (isCrystal ? 0.035 : 0.044),
    z = (root[1] + (isCrystal ? 0.151 : ny * 0.04)) / pitch2;
  return {
    ...s,
    x,
    z,
    root,
    face: face2,
    inside,
    project(f, l) {
      return [x + f * 0.45 + l * 0.045, z + l * 0.19 + f * 0.033];
    },
  };
}
const illusion = (land2, extra) =>
  event(land2, { ...extra, acceptSite: terrainContact, prepareSite: mirrorGround });
export const westLightBetweenTheFacetsArt: WorldIllustration = illusion('crystal', {
  gear(g, s) {
    carry(g, s, 0, 'lens', 0.021);
    carry(g, s, 1, 'fan', 0.031);
    if (s.returning) carry(g, s, 1, ['feather', 'lotus', 'root'][s.variant], 0.015);
  },
  draw(g, s) {
    const facet = s.site.face,
      floor = landmark(s.site, 'root'),
      h = s.hand(s.cast.sage),
      b = s.hand(s.cast.weaver),
      focus = off(floor, 0.037, 0.023),
      lens2 = route(s, h, [0.71, 1.62, off(facet, -0.022, -0.025), 0.018], [6.78, 8.41, h, 0.018]);
    item2(g, 'lens', lens2, 0.021);
    carry(g, s, 1, 'fan', 0.031);
    const colors = [ice2, warm, rose],
      picked2 = s.v,
      spread = s.window(1.47, 2.23, 6.78, 7.31);
    if (spread > 1e-3) {
      g.save();
      g.globalAlpha *= spread * 0.82;
      ink2(g, [off(lens2, -0.062, -0.093), lens2, facet], '#e2dfc0', 21e-4);
      for (let i = 0; i < 3; i++) {
        const original = off(focus, (i - 1) * 0.04, (i % 2) * 0.013),
          q = mix2(original, b, s.at(3.88, 4.88));
        const close = i === picked2 ? 0 : s.at(4.84 + i * 0.11, 5.41 + i * 0.11);
        g.save();
        g.globalAlpha *= 1 - close;
        ink2(g, [facet, q], colors[i], 27e-4);
        g.restore();
        if (i === picked2 && s.p > 4.91) ink2(g, [b, focus], colors[i], 26e-4);
      }
      g.restore();
    }
    const flower = route(s, focus, [6.05, 7.34, b, 0.032]);
    item2(g, ['feather', 'lotus', 'root'][s.v], flower, 0.015, 0, s.at(5.32, 6.36));
    scatter(g, focus, part(s.p, 5.46, 6.31), colors[picked2], 7, 0.038);
  },
});
export const westStainInTheSilverArt: WorldIllustration = illusion('mirror', {
  gear: gear([0, 'brush', 0.026], [1, 'censer', 0.023]),
  draw(g, s) {
    const root = s.site.inside,
      p = s.hand(s.cast.calligrapher),
      h = s.hand(s.cast.invoker),
      jar2 = route(
        s,
        h,
        [0.68, 1.69, off(landmark(s.site, 'root'), 0.027, 0.022), 0.015],
        [6.61, 7.89, h, 0.015],
      );
    carry(g, s, 0, 'brush', 0.026);
    item2(g, 'censer', jar2, 0.023);
    const caught = s.at(4.42, 6.61);
    for (let i = 0; i < 7; i++) {
      const chase = s.at(1.16, 4.1),
        a = (i / 7) * tau + chase * (2 + s.v * 0.8);
      const a0 = off(root, Math.cos(a) * (0.022 + 0.018 * chase), Math.sin(a) * 0.012),
        q = arc(a0, jar2, caught, 0.043 * (1 - i * 0.055));
      const amount =
        s.window(1.11 + i * 0.055, 1.7, 6.42, 6.79) *
        (0.43 + 0.5 * Math.sin((Math.PI * (i + 0.6)) / 8));
      if (amount <= 0) continue;
      g.save();
      g.globalAlpha *= amount;
      bezier(
        g,
        off(q, -9e-3, 2e-3),
        off(q, -2e-3, -5e-3),
        off(q, 3e-3, 6e-3),
        off(q, 9e-3, -3e-3),
        '#5a4a65',
        3e-3,
      );
      g.restore();
      if (i === s.v + 1 && s.p > 2.33 && s.p < 6.56) ribbon2(g, p, q, s.t * 0.85, lavender, 15e-4);
    }
    pulse(g, root, part(s.p, 6.22, 7.32), ice2, 0.078);
  },
});
export const westExchangedFacesArt: WorldIllustration = illusion('mirror', {
  gear(g, s) {
    carry(g, s, 0, 'crest', 0.02);
    held(g, s, 1, 'glass', 0.019);
  },
  stage(a, s) {
    if (s.p >= 2.63 && s.p < (s.v === 1 ? 9.01 : s.v === 2 ? 6.21 : 6.52)) {
      const first = a[0].look;
      a[0].look = a[1].look;
      a[1].look = first;
      [a[0].participant, a[1].participant] = [a[1].participant, a[0].participant];
    }
  },
  draw(g, s) {
    const a = s.hand(s.cast.forgemaster),
      b = s.hand(s.cast.sage),
      glass = s.site.inside;
    carry(g, s, 0, 'crest', 0.02);
    held(g, s, 1, 'glass', 0.019);
    for (const [start, direction] of [
      [1.7, 1],
      [5.35, -1],
    ]) {
      const u = s.at(start, start + 1.43);
      if (u <= 0 || u >= 1) continue;
      if (start > 3 && s.v === 1) {
        scatter(g, glass, u, lavender, 9, 0.041);
        continue;
      }
      const first = direction > 0 ? a : b,
        second = direction > 0 ? b : a;
      const k = u < 0.5 ? arc(first, glass, u * 2, 0.02) : arc(glass, second, u * 2 - 1, 0.029);
      const l =
        u < 0.5
          ? arc(second, off(glass, 0.019, -4e-3), u * 2, 0.03)
          : arc(off(glass, 0.019, -4e-3), first, u * 2 - 1, 0.025);
      aura(g, k, 0.02, '#b2debd', 0.79);
      aura(g, l, 0.02, '#d4b4e7', 0.79);
      item2(g, 'crest', k, 0.016);
      relic(g, 'glass', l, 0.014);
      pulse(g, glass, part(u, 0.36, 0.97), lavender, 0.052);
    }
    if (s.p > 3.55 && s.p < 5.43) {
      const attention = [a, b, mix2(a, b, 0.5)][s.v];
      spark(g, attention, lavender, 29e-4);
    }
  },
});
export const westSingingSplinterArt: WorldIllustration = illusion('crystal', {
  gear: gear([0, 'marbles', 0.02], [1, 'hammer', 0.026]),
  draw(g, s) {
    const c = s.site.face,
      hand = s.hand(s.cast.weaver),
      hammer = s.hand(s.cast.forgemaster),
      floor = landmark(s.site, 'root'),
      turn = s.v;
    carry(g, s, 0, 'marbles', 0.02);
    carry(g, s, 1, 'hammer', 0.026);
    const pinned = [off(c, -0.017, -8e-3), off(c, 0.016, -0.027), off(c, 0.024, 9e-3)][turn];
    const splinter = route(
      s,
      pinned,
      [1.39, 2.32, off(floor, 0.046, 0.012), 0.075],
      [2.67, 3.6, off(hand, 6e-3, -0.035), 0.023],
      [4.09, 4.82, off(hammer, -0.015, -3e-3), 0.046],
      [5.09, 6.73, pinned, 0.086],
    );
    const reveal = s.window(1.32, 1.63, 6.59, 7.16);
    relic(g, 'glass', splinter, 0.015 * reveal, -0.48 + s.at(1.4, 2.35));
    for (let i = 0; i < 3; i++) {
      const t = 2.85 + i * 0.95 + (i === turn ? 0.13 : 0);
      pulse(g, splinter, part(s.p, t, t + 0.77), [ice2, lavender, warm][i], 0.038 + i * 6e-3);
    }
    scatter(g, c, part(s.p, 1.37, 2.02), lavender, 7, 0.043);
    pulse(g, c, part(s.p, 6.58, 7.65), ice2, 0.07);
  },
});
export const westSmokeInThePrismArt: WorldIllustration = illusion('crystal', {
  gear: gear([0, 'censer', 0.024], [1, 'fan', 0.028], [1, 'lens', 0.014, 'out']),
  draw(g, s) {
    const a = s.hand(s.cast.invoker),
      b = s.hand(s.cast.scout),
      c = s.site.face,
      foot = landmark(s.site, 'root'),
      base2 = route(s, a, [0.4, 1.39, off(foot, -0.026, 0.02), 0.014], [6.06, 7.4, a, 0.014]);
    item2(g, 'censer', base2, 0.024);
    carry(g, s, 1, 'fan', 0.028);
    const orbit = s.at(2.25, 4.81),
      trap = s.at(4.66, 5.95),
      haze = s.window(0.91, 1.95, 5.46, 6.05);
    for (let i = 0; i < 9; i++) {
      const n = (i / 9 + s.t * 0.11) % 1,
        q = arc(
          base2,
          off(
            c,
            Math.cos(n * tau + s.v) * 0.045 * orbit,
            -0.021 + Math.sin(n * tau) * 0.019 * orbit,
          ),
          n,
          0.024,
        );
      const cloud = mix2(q, c, trap);
      aura(
        g,
        cloud,
        8e-3 + 8e-3 * (1 - n),
        ['#c6b4b9', '#b2c7cf', '#c7bcab'][s.v],
        haze * (1 - n) * 0.61,
      );
    }
    const gem = route(s, c, [5.4, 6.63, b, 0.046]);
    item2(g, 'lens', gem, 0.014, 0, s.at(4.98, 5.63));
    pulse(g, c, part(s.p, 5.12, 6.25), lavender, 0.065);
    if (s.p > 3.4 && s.p < 5.3) {
      const breeze = s.window(3.42, 4.03, 4.8, 5.33);
      g.save();
      g.globalAlpha *= breeze;
      bezier(g, b, off(b, 0.016, -0.018), off(c, 0.014, 0.011), c, '#d6d7ce', 17e-4);
      g.restore();
    }
  },
});
export const westBentArrowArt: WorldIllustration = illusion('crystal', {
  gear: gear([0, 'bow', 0.034], [1, 'fan', 0.023]),
  draw(g, s) {
    const h = s.hand(s.cast.hunter),
      guard = s.hand(s.cast.rider),
      c = s.site.face,
      aim = off(c, [-0.043, 9e-3, 0.032][s.v], -0.033),
      arm = route(
        s,
        h,
        [1.86, 2.37, c, 4e-3],
        [2.37, 2.68, aim, 1e-3],
        [2.68, 3.24, off(h, -0.014, -0.01), 9e-3],
        [3.24, 3.77, guard, 0.025],
        [6.17, 7.34, h, 0.017],
      );
    carry(g, s, 0, 'bow', 0.034);
    carry(g, s, 1, 'fan', 0.023);
    const fade2 = s.window(1.06, 1.57, 7.28, 7.74);
    if (fade2) {
      g.save();
      g.globalAlpha *= fade2;
      const launched = s.p > 1.86 && s.p < 3.74,
        rev = s.p > 2.63 && s.p < 3.36 ? 1 : -1,
        other = off(arm, 0.021 * rev, launched ? 4e-3 : 0.011);
      paintProp(g, 'arrow', arm, 0.026, Math.atan2(other[1] - arm[1], other[0] - arm[0]) - 2.356);
      g.restore();
    }
    for (const [t, q] of [
      [2.36, c],
      [2.68, aim],
      [3.25, off(h, -0.014, -0.01)],
      [3.77, guard],
    ])
      scatter(g, q, part(s.p, t, t + 0.42), ice2, 5, 0.034);
  },
});
export const westImageInTheDepthsArt: WorldIllustration = illusion('mirror', {
  gear(g, s) {
    held(g, s, 1, 'loom', 0.022);
  },
  stage(a, s) {
    const pos = s.site.inside,
      surf = s.at(4.45, 5.87),
      w = s.window(1.32, 2.01, 6.3, 7.03);
    veil(a[2], w * (0.48 + 0.5 * surf));
    a[2].noGroundShadow = true;
    const join = s.at(5.7, 6.57);
    standAt(
      s,
      2,
      off(
        mix2(pos, s.foot(s.cast.scout), join),
        0.022 * Math.sin(s.at(1.4, 5.7) * tau) * (1 - join),
        0.016 * (1 - surf),
      ),
      1,
    );
  },
  draw(g, s) {
    const d = s.foot(s.cast.mirror),
      h = s.hand(s.cast.weaver),
      rudder = s.site.inside;
    held(g, s, 1, 'loom', 0.022);
    const tight = s.window(2.48, 3.17, 6.15, 6.9);
    if (tight) {
      g.save();
      g.globalAlpha *= tight;
      bezier(
        g,
        h,
        off(h, 0.019, -0.01),
        off(d, [0.025, 0, -0.027][s.v], 0.021),
        off(d, 0, -0.024),
        '#ccb8e3',
        2e-3,
      );
      g.restore();
    }
    pulse(g, rudder, part(s.p, 1.36, 2.61), lavender, 0.063);
    pulse(g, s.foot(s.cast.scout), part(s.p, 6.37, 7.21), ice2, 0.038);
  },
});
export const westPuppetInTheSilverArt: WorldIllustration = illusion('mirror', {
  gear: gear([0, 'puppet', 0.025], [1, 'heart', 0.016]),
  draw(g, s) {
    const a = s.hand(s.cast.forgemaster),
      b = s.hand(s.cast.weaver),
      glass = s.site.inside,
      parallel = off(glass, [0.049, -0.042, 0.033][s.v], 0.014);
    const base2 = route(s, a, [0.65, 1.7, landmark(s.site, 'root'), 0.018], [5.91, 7.19, a, 0.024]),
      other = route(
        s,
        glass,
        [2.45, 3.69, parallel, 0.023],
        [3.85, 4.82, s.point('B'), 0.033],
        [5.08, 6.26, base2, 0.025],
      );
    const turn = s.window(1.47, 2.34, 5.95, 6.5),
      heart = route(s, b, [3.31, 4.63, other, 0.032], [5.22, 6.32, b, 0.022]);
    item2(g, 'puppet', base2, 0.025);
    item2(
      g,
      'puppet',
      off(other, 0, -2e-3 * Math.abs(Math.sin(s.t * 5))),
      0.024,
      -0.16 * Math.sin(s.t * 4.8) * turn,
      turn * 0.79,
    );
    item2(g, 'heart', heart, 0.016);
    if (turn > 0) {
      g.save();
      g.globalAlpha *= turn;
      ink2(g, [off(base2, 0, -8e-3), off(other, 0, -9e-3)], '#d9c7ce', 125e-5);
      g.restore();
    }
    scatter(g, base2, part(s.p, 6.06, 6.74), lavender, 7, 0.037);
  },
});
