import type {
  WorldIllustration,
  WorldComposition,
} from '../../../../../types/worldSceneIllustration';
import {
  amber,
  bolt3,
  current,
  ease3,
  frame,
  halo,
  ice3,
  ice4,
  itemPath,
  jade4,
  landmark,
  ledge,
  ledgeSite,
  mark2,
  moved,
  offset3,
  paintProp,
  paintSprite,
  pinActor,
  pocketCreature,
  reach,
  rim,
  rimSite,
  scene,
  shadow,
  shard,
  spark2,
  stroke,
  sword2,
  tether2,
  token,
  violet4,
} from '../shared/drawing';

export const bladeUnderBlueIceArt: WorldIllustration = scene(
  (g, s) => {
    const { n, v, p } = s,
      split = ease3(n, 0.48, 2.19),
      slot = p('x'),
      from = itemPath(s, 'x', [
        [1.87, 2.87, 0],
        [3.08, 3.83, v === 1 ? 2 : 'r', 0.04],
        [4.1, 5.36, v === 1 ? 2 : v === 2 ? 2 : 0],
        [6.18, 7.02, 'x', 0.032],
        [7.31, 8.56, v === 1 ? 1 : 0],
      ]);
    if (n > 0.4 && n < 8.76) {
      const end2 = offset3(slot, 0.025 * split, -6e-3 * split);
      stroke(
        g,
        [offset3(slot, -0.021 * split, 4e-3), slot, offset3(slot, 0.011, -4e-3), end2],
        '#6f99a9',
        25e-4,
      );
    }
    if (split > 0.05) {
      g.save();
      g.globalAlpha *= split;
      const angle = -0.83 + 2.5 * Math.PI * ease3(n, 3.08, 4.08) - 2.6 * ease3(n, 6.15, 7.05);
      sword2(g, from, angle, ice3, 1);
      if (n > 2.5 && n < 7.58) {
        halo(g, from, 0.023, ice3, 0.6);
        if (n > 4.4 && n < 5.3) bolt3(g, from, s.hand(s.cast.elder), ease3(n, 4.4, 5.3), ice3);
      }
      g.restore();
    }
  },
  (g, s) => {
    if (s.returning)
      s.held(s.v === 1 ? 1 : 0, (q) => sword2(g, q, -0.83 + 2.5 * Math.PI - 2.6, ice3));
  },
  null,
);
export const swordUnderTheCorniceArt: WorldIllustration = scene(
  (g, s) => {
    const { n, v } = s,
      lead = s.foot(s.cast.scout),
      elder = s.hand(s.cast.elder),
      lip = rim(s, 0.011, -0.045),
      letOut = ease3(n, 0.62, 2.56),
      reel = ease3(n, 6.2, 8.83);
    const coil = elder;
    paintProp(g, 'coil', coil, 0.023 - 9e-3 * (letOut - reel));
    if (n > 0.7 && n < 8.92) {
      const knot2 = reach(
        elder,
        offset3(lead, 0, -0.017),
        ease3(n, 0.7, 1.59) * (1 - ease3(n, 8.05, 8.92)),
        6e-3,
      );
      tether2(g, elder, knot2, 0.012 * (1 - ease3(n, 2.02, 2.56)) + 3e-3, '#bb9e72');
    }
    const taking = ease3(n, 1.8, 2.92) * (1 - ease3(n, 4.4, 5.25));
    if (taking) {
      for (let i = 0; i < 4; i++) {
        const c = offset3(lip, 0.014 * i - 0.018, 0.072 * taking * taking);
        shard(g, c, ice3, 0.013 - i * 18e-4);
      }
    }
    if (n > 4.12 && n < 6.6) {
      const load = s.foot(s.cast.rider);
      halo(g, load, 0.045, ice3, 0.56);
      if (v !== 0) bolt3(g, elder, load, ease3(n, 5.1, 6.23), ice3);
    }
  },
  (g, s) =>
    s.held(2, (h) => {
      paintProp(g, 'coil', h, 0.023);
    }),
  (s) => {
    const { n } = s,
      k = ease3(n, 0.32, 1.37) * (1 - ease3(n, 7.1, 8.19)),
      fall = ease3(n, 1.91, 2.63),
      save = ease3(n, 4.85, 6.88),
      away = fall * (1 - save);
    const landing = landmark(s.site, 'rim')(0.042 - 0.11 * away, -0.041 + 0.02 * save),
      rescue3 = landmark(s.site, 'rim')(-0.083 + 0.162 * save, -0.014);
    pinActor(s, 0, landing, k);
    const fly = ease3(n, 2.1, 3.42) * (1 - ease3(n, 6.9, 7.85));
    pinActor(s, 1, rescue3, fly);
    s.cast.scout.z += (0.047 * away) / 0.6549;
    s.cast.scout.h += 0.085 * save * (1 - ease3(n, 6.9, 7.78));
    s.cast.scout.sword = void 0;
    const pilot = s.cast.rider,
      scout = s.cast.scout;
    pilot.h *= 1 - 0.83 * fly;
    const aboard = ease3(n, 3.8, 4.66) * (1 - ease3(n, 6.93, 7.73));
    const stance2 = pilot.vx < 0 ? 0.025 : -0.025;
    pinActor(s, 0, [pilot.x + stance2, pilot.z + 9e-3], aboard);
    scout.h += (pilot.h + 2e-3 - scout.h) * aboard;
    if (n > 2.2 && n < 3.98) {
      scout.action = 'down';
      scout.combatPose = 'hit';
    }
  },
  { prepareSite: rimSite },
);
const frozen = (habitat, draw, travel, direct?: Parameters<typeof scene>[2], options = {}) =>
  scene(draw, travel, direct, {
    ...(habitat.startsWith('near:') ? { prepareSite: ledgeSite } : {}),
    ...options,
  });
const inHand = (g, s, i, col, w = 0.018, kind = 'jade') =>
  s.held(i, (q) => token(g, q, col, w, kind));
const carries = (i, col, w, kind) => (g, s) => inHand(g, s, i, col, w, kind);
const prize = (who, col, w, kind?: string) => (g, s) => {
  if (s.returning) inHand(g, s, who(s.v), col, w, kind);
};
function iceCuts(g: WorldComposition, q, k, _colour = '#7c9dac') {
  if (k <= 0) return;
  paintSprite(g, 'cracks', q, 0.18 * k, 0, 0.117 * k);
  frame(g, 'prop-frost', q, k * 0.68, 0.156 * k, 0.78);
}
function brokenIce(g: WorldComposition, p, spread) {
  if (spread <= 0) return;
  paintSprite(g, 'openPool', p, 0.102 * spread, 0, 0.059 * spread);
  frame(g, 'combat-shards', p, spread * 0.69, 0.145 * spread, 0.92);
}
export const needleInTheGlacierArt: WorldIllustration = frozen(
  'near:crevasse',
  (g, s) => {
    const broken = ledge(s, 0.043, 0.092, 8e-3),
      far = ledge(s, -0.12, -0.05, -0.012);
    const a = moved(s, 1, [
      [1.31, 2.15, broken, 0.013],
      [3.06, 3.76, 'r', 0.039],
      [4.62, 6.23, ledge(s, 0.08, -0.1, 6e-3)],
      [7.15, 8.61, 1, 0.017],
    ]);
    token(g, a, amber, 0.024, 'needle');
    const glow2 = ease3(s.n, 1.73, 2.52) * (1 - ease3(s.n, 7.79, 8.5));
    const bridge2 = ease3(s.n, 5.21, 6.44);
    if (glow2) {
      const target = reach(a, far, bridge2, 0.013);
      current(g, [broken, a, target], s.t, ice4, glow2 * 0.88);
      if (s.n > 4.7)
        tether2(g, s.hand(s.actors[s.v === 1 ? 2 : 0]), a, 0.01 + bridge2 * 9e-3, amber);
      spark2(g, a, ease3(s.n, 2.77, 3.82), ice4, 0.035);
    }
  },
  carries(1, amber, 0.024, 'needle'),
  null,
  {
    terrainIllustration(g, s) {
      const n = s.beat + s.u,
        k = ease3(n, 1.22, 2.4) * (1 - ease3(n, 7.7, 8.7));
      iceCuts(g, ledge(s, 0.075, 0.086), k);
    },
  },
);
export const ridgeCipherArt: WorldIllustration = frozen(
  'near:nunatak',
  (g, s) => {
    const spot = ledge(s, -0.18, 0.08, 0.037);
    const paper3 = moved(s, 0, [
      [1.26, 2.1, 'x'],
      [2.44, 3.16, spot, 0.016],
      [3.18, 3.89, 'l', 0.043],
      [5.07, 6.24, spot, 0.023],
      [7.14, 8.66, [2, 0, 1][s.v], 0.027],
    ]);
    token(g, paper3, s.n > 6.68 ? ice4 : '#e4d4b1', 0.021, 'paper');
    const glow2 = ease3(s.n, 2.01, 2.64) * (1 - ease3(s.n, 7.71, 8.45));
    if (glow2) {
      halo(g, spot, 0.048, ice4, 0.63 * glow2);
      for (let i = 0; i < 3; i++) {
        const a = offset3(spot, -0.023 + 0.015 * i, -0.024 - i * 4e-3),
          b = offset3(a, 0.018, -0.014);
        current(g, [a, b, paper3], s.t + i * 0.3, ice4, glow2 * 0.72);
      }
    }
    spark2(g, spot, ease3(s.n, 2.93, 3.74), violet4, 0.047);
  },
  (g, s) =>
    inHand(g, s, s.returning ? [2, 0, 1][s.v] : 0, s.returning ? ice4 : '#e4d4b1', 0.021, 'paper'),
);
export const houndUnderGlacierGlassArt: WorldIllustration = frozen(
  'on:blueIce',
  (g, s) => {
    const slit2 = s.p('c'),
      frozenCore = moved(s, slit2, [
        [2.61, 3.15, 'y', 0.017],
        [4.54, 5.44, 'd', 0.026],
        [6.51, 8.61, s.v === 0 ? 0 : 1, 0.029],
      ]);
    const lift = ease3(s.n, 2.46, 2.91);
    if (lift) token(g, frozenCore, ice4, 0.017 * lift);
    spark2(g, slit2, ease3(s.n, 2.08, 3.11), ice4, 0.048);
    if (s.n > 5.76 && s.n < 7.98) {
      tether2(
        g,
        s.hand(s.actors[s.v === 1 ? 0 : 1]),
        offset3(s.foot(s.cast.beast), 0, -0.028),
        0.015,
        ice4,
      );
    }
  },
  prize((v) => (v === 0 ? 0 : 1), ice4, 0.017),
  (s) => {
    pocketCreature(s, 2, s.p('c'), 2.18, 3.01, 7.12, 8.02);
    s.cast.beast.noGroundShadow = (s.cast.beast.alpha ?? 1) < 0.55;
  },
  {
    terrainIllustration(g, s) {
      const n = s.beat + s.u,
        k = ease3(n, 1.62, 2.52) * (1 - ease3(n, 7.92, 8.85)),
        p = mark2(s, 'c');
      iceCuts(g, p, k, '#7295ae');
      brokenIce(g, p, ease3(n, 2.23, 2.91) * (1 - ease3(n, 7.85, 8.85)));
    },
  },
);
export const snowQuenchingAHeartPillArt: WorldIllustration = frozen(
  'near:blueIce',
  (g, s) => {
    const bed = ledge(s, -0.13, 0.013, 8e-3),
      snow = ledge(s, 0.13, -0.039, 8e-3);
    const cup = moved(s, 0, [
      [1.1, 1.9, 'u'],
      [7.38, 8.36, 0],
    ]);
    token(g, cup, amber, 0.024, 'cauldron');
    const flight3 = ease3(s.n, 2.33, 2.87),
      cool = ease3(s.n, 4.64, 5.82),
      keep2 = [0, 1, 2][s.v];
    const pill2 = moved(s, reach(cup, bed, flight3, 0.037), [
      [3.18, 3.93, snow, 0.036],
      [4.63, 5.76, bed, 0.024],
      [6.18, 7.12, cup, 0.025],
      [7.77, 8.56, keep2, 0.014],
    ]);
    if (flight3) {
      g.save();
      g.globalAlpha *= flight3;
      paintProp(g, cool > 0.54 ? 'coolPill' : 'pill', pill2, 0.013);
      g.restore();
      halo(g, pill2, 0.037, cool > 0.54 ? ice4 : amber, 0.79 * flight3);
    }
    const heat2 = ease3(s.n, 2.23, 2.71) * (1 - ease3(s.n, 6.38, 7.39));
    if (heat2) current(g, [snow, bed, pill2], s.t, ice4, heat2 * 0.72);
    spark2(g, pill2, ease3(s.n, 4.71, 5.63), ice4, 0.051);
  },
  (g, s) => {
    inHand(g, s, 0, amber, 0.024, 'cauldron');
    if (s.returning) s.held(s.v, (q) => paintProp(g, 'coolPill', q, 0.013));
  },
  null,
  { on: ['firn'] },
);
export const footprintsBeforeTheMasterArt: WorldIllustration = frozen(
  'on:firn',
  (g, s) => {
    const first = s.p('a'),
      last = s.p('d');
    for (let j = 0; j < 9; j++) {
      const p = reach(first, last, j / 8, 0.034),
        k =
          ease3(s.n, 1.17 + j * 0.1, 1.85 + j * 0.14) *
          (1 - ease3(s.n, 6.64 + j * 0.12, 7.2 + j * 0.12));
      if (k <= 0) continue;
      g.save();
      g.globalAlpha *= k * 0.73;
      shadow(g, offset3(p, j % 2 ? 4e-3 : -4e-3, 0), 0.021, 0.012, 0.9);
      g.restore();
    }
    if (s.n > 7.24) {
      const p = moved(s, s.p('n'), [[7.35, 8.58, s.v === 1 ? 1 : 0, 0.02]]);
      token(g, p, ice4, 0.015 * ease3(s.n, 7.24, 7.78), 'jade');
    }
  },
  prize((v) => (v === 1 ? 1 : 0), ice4, 0.015, 'jade'),
  (s) => {
    pocketCreature(s, 2, s.p('n'), 2.32, 3.02, 7.13, 8.22);
    s.cast.mirror.alpha = (s.cast.mirror.alpha ?? 1) * 0.86;
  },
);
export const duelOverTheGlacierPearlArt: WorldIllustration = frozen(
  'near:crevasse',
  (g, s) => {
    const source = ledge(s, -0.09, 0.05, 0.019),
      lift = ease3(s.n, 1.82, 2.86),
      split = ease3(s.n, 4.16, 5.05);
    const nectar = moved(s, reach(source, s.p('c'), lift, 0.055), [
      [5.81, 6.45, 'u', 0.024],
      [7.18, 8.43, s.v === 1 ? 1 : 0, 0.016],
    ]);
    const mate = moved(s, nectar, [
      [4.33, 5.92, 'd', 0.039],
      [6.82, 8.36, 2, 0.013],
    ]);
    if (lift) {
      paintProp(g, 'pearl', nectar, 0.017 * lift);
      halo(g, nectar, 0.035, ice4, 0.78 * lift);
      if (split) paintProp(g, 'jade', offset3(mate, 0, -5e-3), 0.011 * split);
    }
    spark2(g, nectar, ease3(s.n, 4.3, 5.09), ice4, 0.06);
    if (s.n > 2.01 && s.n < 7.29)
      current(
        g,
        [source, nectar, s.hand(s.cast.elder)],
        s.t,
        ice4,
        0.78 * (1 - ease3(s.n, 6.71, 7.29)),
      );
  },
  (g, s) => {
    if (s.returning) {
      s.held(s.v === 1 ? 1 : 0, (q) => paintProp(g, 'pearl', q, 0.017));
      s.held(2, (q) => paintProp(g, 'jade', offset3(q, 0, -5e-3), 0.011));
    }
  },
  null,
);
export const dewUnderTheCorniceArt: WorldIllustration = frozen(
  'near:crevasse',
  (g, s) => {
    const ridge2 = ledge(s, -0.12, 0.057, 0.039),
      deep = ledge(s, -0.09, 0.049, -0.1);
    const bowl = moved(s, 1, [
      [1.43, 2.29, s.v === 2 ? 1 : 0, 0.012],
      [6.79, 8.14, s.v === 1 ? 2 : 1, 0.019],
    ]);
    token(g, bowl, '#a4bbc3', 0.026, 'bowl');
    if (s.n > 2.3 && s.n < 7.35) {
      for (let i = 0; i < 4; i++) {
        const begin = 2.34 + i * 0.7,
          k = ease3(s.n, begin, begin + 1.03);
        if (!k || k >= 1) continue;
        const stop = i === 3 ? offset3(bowl, 0, -5e-3) : deep,
          q = reach(ridge2, stop, k, 7e-3 * Math.sin(i));
        paintProp(g, 'dew', q, 8e-3);
        halo(g, q, 0.01, ice4, 0.77);
      }
      const a = ease3(s.n, 4.1, 5.8);
      current(g, [ridge2, deep, bowl], s.t, ice4, a * (1 - ease3(s.n, 6.41, 7.26)));
    }
    spark2(g, bowl, ease3(s.n, 5.6, 6.58), jade4, 0.042);
  },
  (g, s) => inHand(g, s, s.returning && s.v === 1 ? 2 : 1, '#a4bbc3', 0.026, 'bowl'),
  (s) => {
    const k = ease3(s.n, 2.12, 3.08) * (1 - ease3(s.n, 5.93, 6.82));
    pinActor(s, 0, landmark(s.site, 'rim')(-0.091, 0.07), k * 0.88);
    s.cast.rider.h *= 1 - 0.6 * k;
    s.cast.rider.noGroundShadow = k > 0.6;
  },
);
export const warmRootUnderIceArt: WorldIllustration = frozen(
  'on:blueIce',
  (g, s) => {
    const a = moved(s, 1, [
      [1.35, 2.04, 'y'],
      [3.82, 4.72, 'v', 0.014],
      [7.37, 8.33, 1],
    ]);
    const b = moved(s, 2, [
      [1.42, 2.14, 'u'],
      [5.3, 6.15, 'x', 0.019],
      [7.27, 8.39, 2],
    ]);
    token(g, a, ice4, 0.016);
    token(g, b, amber, 0.014);
    const pulse2 = ease3(s.n, 2.12, 2.83) * (1 - ease3(s.n, 7.5, 8.19));
    const patient = offset3(s.foot(s.cast.traveller), -8e-3, -0.018);
    if (pulse2) {
      halo(g, patient, 0.049, s.n > 5.7 ? amber : ice4, pulse2 * 0.82);
      current(g, [a, b, patient], s.t, s.n > 5.7 ? amber : ice4, pulse2 * 0.91);
    }
    spark2(g, patient, ease3(s.n, 5.62, 6.32), amber, 0.062);
  },
  (g, s) => {
    inHand(g, s, 1, ice4, 0.016);
    inHand(g, s, 2, amber, 0.014);
  },
  null,
  {
    terrainIllustration(g, s) {
      const n = s.beat + s.u,
        k = ease3(n, 1.76, 2.62) * (1 - ease3(n, 6.03, 7.24));
      iceCuts(g, mark2(s, 'x'), k);
    },
  },
);
