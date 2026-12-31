import type {
  WorldIllustration,
  WorldComposition,
} from '../../../../../types/worldSceneIllustration';
import {
  amber,
  center,
  current,
  disc,
  ease3,
  flecks,
  floorRing,
  frame,
  halo,
  ice3,
  ice4,
  itemPath,
  jade2,
  jade4,
  landmark,
  ledge,
  ledgeSite,
  moved,
  offset3,
  paintProp,
  paintSprite,
  pale,
  pinActor,
  pitch2,
  pocketCreature,
  random,
  reach,
  rim,
  rimSite,
  scene,
  shard,
  spark2,
  stroke,
  tether2,
  token,
  violet4,
} from '../shared/drawing';

export const jadeLoadstarArt: WorldIllustration = scene(
  (g, s) => {
    const { n, v } = s,
      lip = rim(s, -0.06, 0.09),
      high = offset3(lip, 0.012 * Math.sin(s.t * 0.8), -0.059),
      open = ease3(n, 0.8, 2.2),
      rock = reach(lip, high, open, 8e-3),
      miss = ease3(n, 3.07, 3.8) * (1 - ease3(n, 4.42, 5.24));
    const main = reach(
      offset3(rock, 0.037 * miss, 0.046 * miss),
      s.hand(s.actors[v === 0 ? 2 : v === 1 ? 1 : 0]),
      ease3(n, 6.17, 8.62),
      0.022,
    );
    const socket2 = itemPath(s, 2, [
      [0.72, 1.63, 'y'],
      [8.1, 8.89, 2],
    ]);
    disc(g, socket2, 9e-3, jade2);
    if (n > 0.72) {
      const emerging = ease3(n, 0.72, 1.39);
      shard(g, main, '#a8a0a5', 0.029 * emerging);
      if (n < 2) flecks(g, lip, ease3(n, 0.83, 1.85), pale, 0.022);
      if (n > 2 && n < 7.8)
        for (const i of [0, 1, 2]) {
          const attach = i === 2 ? socket2 : s.hand(s.actors[i]);
          tether2(
            g,
            attach,
            main,
            6e-3 + (i === 0 ? 0.022 * miss : 0),
            i === 1 ? '#b9c9b9' : '#a9b9c0',
          );
        }
      if (miss > 0.2) flecks(g, main, ease3(n, 3.03, 4.21), ice3, 0.036);
    }
  },
  (g, s) => {
    s.held(2, (q) => disc(g, q, 9e-3, jade2));
    if (s.returning)
      s.held(s.v === 0 ? 2 : s.v === 1 ? 1 : 0, (q) => shard(g, q, '#a8a0a5', 0.029));
  },
  (s) => {
    const k = ease3(s.n, 1.85, 2.56) * (1 - ease3(s.n, 6.56, 7.65));
    pinActor(s, 0, landmark(s.site, 'rim')(-0.073, 0.11), k);
    s.cast.rider.h *= 1 - 0.73 * k;
  },
  { prepareSite: rimSite },
);
function oppositeShelf(c, feature) {
  const [x, z] = center(c),
    [a, b] = center(feature);
  return feature.near
    .filter((n) => n?.claimable && n.biome === c.biome && n !== c)
    .sort((l, r) => {
      const rank = (n) => {
        const [u, v] = center(n);
        return (u - a) * (a - x) + (v - b) * (b - z);
      };
      return rank(r) - rank(l);
    })
    .find((n) => {
      const [u, v] = center(n);
      return (u - a) * (a - x) + (v - b) * (b - z) > 0.1;
    });
}
function chip(g: WorldComposition, q, w = 0.021, c = '#97929b') {
  paintProp(g, c === '#a99bb8' ? 'amethyst' : 'ore', q, w);
}
const edge2 = (draw, travel, direct?: Parameters<typeof scene>[2], options = {}) =>
  scene(draw, travel, direct, { prepareSite: ledgeSite, ...options });
const court = (draw, travel, direct, options = {}) => scene(draw, travel, direct, options);
const held2 = (g, s, i, kind, col, w) => s.held(i, (p) => token(g, p, col, w, kind));
const packed =
  (kind, col, w, who = 0) =>
  (g, s) =>
    held2(g, s, who, kind, col, w);
const picked = (kind, col, w, who) => (g, s) => {
  if (s.returning) held2(g, s, who(s.v), kind, col, w);
};
function engravings(g: WorldComposition, s, brightness) {
  if (brightness <= 0) return;
  for (let i = 0; i < 4; i++) {
    const p = oathChannel(s.site.cell, i);
    frame(g, i === s.variant ? 'combat-gold' : 'combat-seal', p, 0.25, 0.144, brightness, 0, 0.084);
  }
}
function oathChannel(cell, i) {
  const [x, y] = cell.xy,
    k = 186 + i * 3;
  const angle = random(cell, 184) * Math.PI + i * Math.PI * 0.55 + 0.23;
  const radius = 0.76 + random(cell, k + 1) * 0.028;
  return [x + Math.cos(angle) * radius, y + 0.073 + Math.sin(angle) * radius * pitch2 * 0.76];
}
export const accordJudgeArt: WorldIllustration = court(
  (g, s) => {
    const middle = s.p('c'),
      at3 = moved(s, 0, [
        [1.27, 2.09, 'c', 0.015],
        [4.82, 5.91, s.v === 1 ? 1 : 0, 0.021],
      ]);
    token(g, at3, s.n > 7 ? amber : jade4, 0.019, 'jade');
    const wake = ease3(s.n, 1.26, 2.18),
      decay = 1 - ease3(s.n, 2.38, 2.94);
    if (wake && decay) {
      const source = oathChannel(s.site.cell, s.v),
        landing = offset3(s.p('n'), 0, -0.012);
      const tip = reach(source, landing, wake, 0.024);
      g.save();
      g.globalAlpha *= decay;
      tether2(g, source, tip, 0.016, amber);
      halo(g, tip, 0.017, amber, 0.88);
      g.restore();
    }
    if (s.n > 1.42 && s.n < 8.24) {
      const k = ease3(s.n, 1.42, 2.4) * (1 - ease3(s.n, 7.48, 8.24));
      current(
        g,
        [middle, offset3(middle, 0, -0.031), s.hand(s.cast.elder)],
        s.t,
        violet4,
        k * 0.76,
      );
    }
    spark2(g, at3, ease3(s.n, 6.58, 7.47), amber, 0.046);
  },
  (g, s) =>
    held2(g, s, s.returning && s.v === 1 ? 1 : 0, 'jade', s.returning ? amber : jade4, 0.019),
  (s) => {
    pocketCreature(s, 2, offset3(s.p('n'), 0, -0.012), 2.02, 2.95, 7.24, 8.45);
    s.cast.elder.alpha = (s.cast.elder.alpha ?? 1) * 0.83;
  },
  {
    terrainIllustration(g, s) {
      const n = s.beat + s.u;
      engravings(g, s, ease3(n, 1.12, 2.11) * (1 - ease3(n, 8.11, 8.88)));
    },
  },
);
export const bellOverTheGulfArt: WorldIllustration = edge2(
  (g, s) => {
    const keeper2 = s.v === 0 ? 0 : 2,
      mouth = ledge(s, -0.065, 0.076, 0.025);
    const bell4 = moved(s, 0, [
      [1.22, 1.88, 'x'],
      [3.24, 3.84, offset3(mouth, 0.052, 0.016), 0.024],
      [4.4, 5.12, 'y', 0.019],
      [7.15, 8.75, keeper2, 0.017],
    ]);
    const ring3 = ease3(s.n, 2.2, 2.84) * (1 - ease3(s.n, 6, 6.98));
    token(g, bell4, amber, 0.023, 'bell');
    for (let j = 0; j < 3; j++) {
      const origin = ledge(s, -0.24 - j * 0.05, 0.105 - j * 0.11, 0.019 + j * 0.041);
      const a = ease3(s.n, 4.03 + j * 0.25, 6.69 + j * 0.25);
      if (a <= 0 || a >= 1) continue;
      const q = reach(origin, bell4, a, 0.06 * Math.sin((j + 1) * 0.57));
      chip(g, q, 0.013 * Math.sin(Math.PI * a));
      floorRing(g, bell4, 0.019 + a * 0.029, amber, ring3 * Math.sin(Math.PI * a));
    }
    spark2(g, bell4, ease3(s.n, 7.02, 7.83), amber, 0.044);
  },
  (g, s) => held2(g, s, s.returning && s.v !== 0 ? 2 : 0, 'bell', amber, 0.023),
  null,
);
export const skyWolfFromTheRiftArt: WorldIllustration = edge2(
  (g, s) => {
    const mouth = ledge(s, 0.013, 0.046, 9e-3),
      seal = moved(s, 1, [
        [1.15, 2.01, 'y'],
        [7.45, 8.49, 1],
      ]);
    token(g, seal, jade4, 0.018, 'seal');
    if (s.n > 2 && s.n < 8.45) {
      const power = ease3(s.n, 2, 2.71) * (1 - ease3(s.n, 7.85, 8.45));
      halo(g, mouth, 0.068, violet4, 0.68 * power);
      floorRing(g, mouth, 0.058, ice4, power * 0.58, 0.55);
      if (s.n > 5.9)
        tether2(
          g,
          s.hand(s.actors[s.v === 1 ? 0 : 1]),
          offset3(s.foot(s.cast.beast), 0, -0.028),
          0.019,
          amber,
        );
    }
  },
  packed('seal', jade4, 0.018, 1),
  (s) => {
    pocketCreature(s, 2, ledge(s, 0.013, 0.046, 9e-3), 2.2, 3.05, 7.28, 8.12);
    s.cast.beast.noGroundShadow = (s.cast.beast.alpha ?? 1) < 0.5;
  },
);
export const writLeftOnTheOtherShelfArt: WorldIllustration = edge2(
  (g, s) => {
    const shelf = landmark(s.site, 'other').xy,
      source = offset3(shelf, -0.12, -0.11);
    const record = moved(s, source, [
      [5.26, 5.95, 0, 0.026],
      [7.6, 8.53, s.v === 1 ? 0 : 1, 0.014],
    ]);
    token(g, record, s.n > 5.4 ? '#dac7a8' : '#e3cdb0', 0.021, 'paper');
    const line2 = ease3(s.n, 2.02, 2.58) * (1 - ease3(s.n, 7.42, 8.02));
    if (line2 > 1e-3) {
      g.save();
      g.globalAlpha *= line2;
      tether2(
        g,
        s.hand(s.cast.scout),
        offset3(s.foot(s.cast.rider), 0, -0.013),
        0.055 + Math.sin(s.t * 2.3) * 9e-3,
        amber,
      );
      g.restore();
    }
    spark2(g, source, ease3(s.n, 5.14, 5.97), amber, 0.043);
  },
  picked('paper', '#dac7a8', 0.021, (v) => (v === 1 ? 0 : 1)),
  (s) => {
    const [x, z] = center(landmark(s.site, 'other'));
    const flight3 = ease3(s.n, 2.12, 5.24) * (1 - ease3(s.n, 5.94, 7.11));
    pinActor(s, 0, [x - 0.12, z - 0.1], flight3);
    s.cast.rider.h += 0.22 * Math.sin(Math.PI * flight3);
  },
  {
    acceptSite: (c, f) => Boolean(oppositeShelf(c, f)),
    prepareSite(site) {
      return { ...ledgeSite(site), other: oppositeShelf(site.cell, site.feature) };
    },
  },
);
export const stairWithOneLooseStepArt: WorldIllustration = edge2(
  (g, s) => {
    const pin = moved(s, 1, [
      [1.3, 2.12, 'y'],
      [7.01, 8.39, 1],
    ]);
    token(g, pin, amber, 0.015, 'needle');
    const forming = ease3(s.n, 0.88, 2.28),
      back = ease3(s.n, 5.82, 7.92);
    for (let j = 0; j < 3; j++) {
      const loosen = j === (s.v === 2 ? 2 : 1) ? ease3(s.n, 2.7, 3.95) : 0;
      const set = ledge(s, -0.025 - j * 0.055, 0.03 + 0.011 * j, 0.013 + j * 0.012);
      const old = ledge(s, -0.11 - j * 0.07, 0.02 + j * 0.044, -0.055);
      const p = reach(
        reach(old, set, forming),
        offset3(set, j * 0.014, 0.092),
        loosen * (1 - back),
        0.032 * loosen,
      );
      const size = 0.042 * forming * (1 - back);
      paintSprite(g, 'ledge', p, size * 1.4, -0.14, size * 0.64);
      if (size > 0.01) current(g, [pin, p], s.t, amber, (1 - back) * 0.49);
    }
    spark2(g, ledge(s, -0.11, 0.04, 0.01), ease3(s.n, 3.1, 3.8), amber, 0.057);
  },
  packed('needle', amber, 0.015, 1),
  (s) => {
    const slip = ease3(s.n, 2.8, 3.54) * (1 - ease3(s.n, 4.13, 5.05)),
      [x, z] = landmark(s.site, 'rim')(-0.08, 0.065);
    pinActor(s, 0, [x, z], 0.64 * slip);
    s.cast.scout.z += 0.032 * slip;
    s.cast.scout.noGroundShadow = slip > 0.5;
  },
  { acceptSite: (c) => c.fracture },
);
export const oathNeedsTwoHandsArt: WorldIllustration = court(
  (g, s) => {
    const traveler = s.v === 1 ? 1 : 2,
      origin = s.p('c');
    const left = moved(s, 0, [
      [1.35, 2.12, 'x'],
      [5.1, 6.17, offset3(origin, -0.011, 0), 0.017],
      [7.43, 8.54, traveler],
    ]);
    const right = moved(s, 1, [
      [1.19, 2.04, 'y'],
      [5.21, 6.22, offset3(origin, 0.01, -1e-3), 0.019],
      [7.38, 8.56, traveler],
    ]);
    token(g, left, amber, 0.014);
    token(g, offset3(right, s.n > 8.57 ? 0.01 : 0, -4e-3), jade4, 0.014);
    if (s.n > 2.12 && s.n < 8.2) {
      const hold = ease3(s.n, 2.12, 2.68) * (1 - ease3(s.n, 7.45, 8.2));
      current(
        g,
        [left, offset3(origin, 0, -0.028), right],
        s.t,
        hold > 0.74 ? jade4 : amber,
        hold * 0.84,
      );
      spark2(g, origin, ease3(s.n, 5.88, 6.5), amber, 0.051);
    }
  },
  (g, s) => {
    const holder = s.v === 1 ? 1 : 2;
    if (s.returning) {
      s.held(holder, (q) => {
        token(g, q, amber, 0.014);
        token(g, offset3(q, 0.01, -4e-3), jade4, 0.014);
      });
    } else {
      s.held(0, (q) => token(g, q, amber, 0.014));
      s.held(1, (q) => token(g, offset3(q, 0, -4e-3), jade4, 0.014));
    }
  },
  null,
  {
    terrainIllustration(g, s) {
      const n = s.beat + s.u;
      engravings(g, s, ease3(n, 5.17, 6.8) * (1 - ease3(n, 8.11, 8.8)));
    },
  },
);
export const lensForASunkenCourtArt: WorldIllustration = edge2(
  (g, s) => {
    const lensAt = moved(s, 0, [
      [1.24, 2.08, 'x'],
      [3.26, 4.08, 'l', 0.017],
      [4.8, 5.73, 'u', 0.017],
      [7.41, 8.59, 0],
    ]);
    token(g, lensAt, ice4, 0.021, 'lens');
    const below = ledge(s, -0.23, -0.043, -0.125),
      rise = ease3(s.n, 4.94, 6.25);
    const shard2 = moved(s, reach(below, ledge(s, -0.1, -0.052, 0.039), rise, 0.016), [
      [6.62, 8.44, s.v === 1 ? 1 : 2, 0.042],
    ]);
    const glow2 = ease3(s.n, 2.18, 2.92) * (1 - ease3(s.n, 7.56, 8.06));
    if (glow2 > 0.01) {
      halo(g, below, 0.072, violet4, 0.71 * glow2);
      current(g, [lensAt, ledge(s, -0.1, -0.03, 0.033), below, shard2], s.t, ice4, glow2);
    }
    if (s.n > 4.92) chip(g, shard2, 0.022 * ease3(s.n, 4.92, 5.38), '#a99bb8');
  },
  (g, s) => {
    s.held(0, (q) => token(g, q, ice4, 0.021, 'lens'));
    if (s.returning) s.held(s.v === 1 ? 1 : 2, (q) => chip(g, q, 0.022, '#a99bb8'));
  },
);
export const borrowedGravityArt: WorldIllustration = edge2(
  (g, s) => {
    const sink = ledge(s, -0.29, 0.075, -0.068),
      from = s.foot(s.cast.invoker),
      weight = moved(s, 2, [
        [1.22, 2.18, 'u'],
        [4.14, 5.33, ledge(s, 0.089, -0.04, 0.017), 0.024],
        [7.37, 8.82, 2],
      ]);
    token(g, weight, amber, 0.022);
    const trap = ease3(s.n, 2.15, 3.23) * (1 - ease3(s.n, 5.57, 6.89));
    if (trap) {
      halo(g, sink, 0.077, violet4, trap * 0.72);
      current(g, [from, reach(from, sink, 0.32, 0.031), sink], s.t, violet4, trap * 0.89);
      for (const i of [1, 2]) {
        const q = s.hand(s.actors[i]);
        g.save();
        g.globalAlpha *= trap;
        tether2(g, q, offset3(from, 0, -0.026), 0.032 + trap * 0.013, i === 1 ? amber : jade4);
        g.restore();
      }
    }
    spark2(g, weight, ease3(s.n, 6.2, 6.86), amber, 0.047);
  },
  packed('jade', amber, 0.022, 2),
  (s) => {
    const k = ease3(s.n, 2.55, 4.39) * (1 - ease3(s.n, 4.99, 6.46));
    pinActor(s, 0, landmark(s.site, 'rim')(-0.22, 0.069), k);
    s.cast.invoker.h += 0.064 * k;
    s.cast.invoker.noGroundShadow = k > 0.4;
  },
);
export const manualSplitAcrossACliffArt: WorldIllustration = edge2(
  (g, s) => {
    const lip = ledge(s, -0.018, -0.095, 0.012),
      fall = ledge(s, -0.14, 0.067, -0.084),
      keeper2 = s.v === 1 ? 0 : 1;
    const page = moved(s, 0, [
      [1.16, 2.04, 'x'],
      [7.2, 8.66, keeper2, 0.013],
    ]);
    const ink5 = ease3(s.n, 1.86, 3.27) * (1 - ease3(s.n, 7.22, 8.59));
    if (ink5 > 0.01) {
      g.save();
      g.globalAlpha *= ink5;
      for (let i = 0; i < 3; i++) {
        const a = offset3(lip, i * 0.018, i * 8e-3),
          b = offset3(fall, i * 0.021, i * 0.01);
        const middle = reach(a, b, 0.47, 9e-3);
        stroke(g, [a, offset3(a, 0.013, -0.012), offset3(a, 0.024, -9e-3)], amber, 27e-4);
        stroke(g, [b, offset3(b, 0.01, -0.016), offset3(b, 0.024, -0.012)], jade4, 21e-4);
        current(g, [a, middle, b, page], s.t + i * 0.2, ice4, 0.68);
      }
      g.restore();
    }
    token(g, page, s.n > 6.15 ? '#d0e3da' : '#e1ccad', 0.023, 'paper');
    spark2(g, page, ease3(s.n, 6.15, 7.05), amber, 0.049);
  },
  (g, s) =>
    held2(
      g,
      s,
      s.returning && s.v !== 1 ? 1 : 0,
      'paper',
      s.returning ? '#d0e3da' : '#e1ccad',
      0.023,
    ),
);
