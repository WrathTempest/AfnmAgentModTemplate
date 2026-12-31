import type { WorldIllustration } from '../../../../../types/worldSceneIllustration';
import {
  amber,
  bolt3,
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
  ledge,
  ledgeSite,
  moved,
  offset3,
  oval3,
  paintProp,
  pale,
  pitch2,
  pocketCreature,
  reach,
  scene,
  spark2,
  tag,
  tether2,
  token,
  violet4,
} from '../shared/drawing';

export const swordMailInterceptionArt: WorldIllustration = scene(
  (g, s) => {
    const { n, v } = s,
      letter = itemPath(s, 0, [
        [2.25, 3.03, 2, 0.027],
        [4.21, 4.9, v === 0 ? 1 : 'd', 0.043],
        [6.1, 7.16, 1, 0.011],
        [8.05, 8.8, v === 0 ? 0 : 1],
      ]);
    tag(g, letter, '#d5b177', 9e-3);
    tether2(
      g,
      offset3(letter, 0, 3e-3),
      offset3(letter, -0.01 - 4e-3 * Math.sin(s.t * 2), 9e-3),
      -3e-3,
      '#b5785c',
    );
    if (n > 3.62 && n < 5.1)
      bolt3(g, s.hand(s.actors[v === 1 ? 1 : 0]), letter, ease3(n, 3.62, 5.1), pale);
    if (n > 5 && n < 6.6 && v !== 0) {
      const k = ease3(n, 5, 6.6);
      floorRing(g, s.p('d'), 8e-3 + 0.035 * k, jade2, 0.75 * (1 - k));
    }
  },
  (g, s) =>
    s.held(s.returning && s.v !== 0 ? 1 : 0, (q) => {
      tag(g, q, '#d5b177', 9e-3);
      tether2(g, q, offset3(q, -0.012, 9e-3), -3e-3, '#b5785c');
    }),
  (s) => {
    if (s.n > 1 && s.n < 7) {
      const k = ease3(s.n, 1, 1.9) * (1 - ease3(s.n, 6.5, 7));
      s.cast.hunter.h -= 0.065 * k;
    }
  },
);
export const nineBreathVortexArt: WorldIllustration = scene(
  (g, s) => {
    const { n, v } = s,
      student = s.foot(s.cast.invoker),
      left = itemPath(s, 1, [
        [0.8, 1.72, 'x'],
        [8.9, 9.75, 1],
      ]),
      right = itemPath(s, 2, [
        [0.88, 1.8, 'y'],
        [8.8, 9.78, 2],
      ]);
    disc(g, left, 75e-4, jade2);
    disc(g, right, 75e-4, ice3);
    const charge = ease3(n, 1.3, 2.6) * (1 - ease3(n, 8.66, 9.73)),
      surge = ease3(n, 2.8, 3.54) * (1 - ease3(n, 4.12, 5.59));
    if (charge > 1e-3) {
      const center2 = s.p('c');
      for (let j = 0; j < 3; j++) {
        const k = (s.t * 0.22 + j / 3) % 1,
          a = k * 2 * Math.PI + (v === 2 ? -1 : 1) * s.t * 0.85;
        const land2 = reach(left, right, j / 2),
          orb = offset3(
            center2,
            Math.cos(a) * (0.014 + 0.019 * surge),
            -0.02 - k * 0.034 + Math.sin(a) * 8e-3,
          );
        const q = reach(land2, orb, ease3(k, 0, 0.32));
        halo(g, q, 0.01 + j * 1e-3, ice3, charge * 0.82);
        oval3(g, q, 3e-3, 25e-4, '#e2e2b2');
      }
      floorRing(g, center2, 0.045 + 0.013 * surge, ice3, 0.72 * charge);
      if (n > 5.55 && n < 8.65) {
        const k = ease3(n, 5.55, 7.85);
        const p = reach(s.p('c'), student, k);
        halo(g, offset3(p, 0, -0.017), 0.048, jade2, 0.65);
      }
    }
    if (n > 3 && n < 4.7) flecks(g, student, ease3(n, 3, 4.7), pale, 0.07);
  },
  (g, s) => {
    s.held(1, (q) => disc(g, q, 75e-4, jade2));
    s.held(2, (q) => disc(g, q, 75e-4, ice3));
  },
  null,
);
function windContact(cell, feature, geometry) {
  const [x, z] = center(cell);
  const basin = geometry?.windWells?.get(feature.key),
    fin = geometry?.windFins?.get(feature.key);
  if (basin) {
    const [cx, cz] = basin.center;
    return basin.point(Math.atan2(z - cz, x - cx), 0.81);
  }
  if (fin)
    return [fin.x + Math.sign(x - fin.x) * fin.width * 0.2, fin.z - (fin.height * 0.14) / pitch2];
}
function spectralSite(site) {
  const base2 = ledgeSite(site),
    [x, z] = center(site.cell),
    anchor = windContact(site.cell, site.feature, site.survey.encounterGeometry);
  if (!anchor) return base2;
  const dx = x - anchor[0],
    dz = z - anchor[1],
    d = Math.hypot(dx, dz) || 1;
  return {
    ...base2,
    focus: anchor,
    rim(back, along) {
      return [
        anchor[0] + (dx / d) * back + (dz / d) * along,
        anchor[1] + (dz / d) * back - (dx / d) * along,
      ];
    },
  };
}
function nearWind(cell, feature, world) {
  const p = windContact(cell, feature, world.encounterGeometry);
  if (!p) return true;
  if (feature.terrain === 'windstone') return cell.xy[1] > p[1] * pitch2 - 0.06;
  const [x, z] = center(cell);
  return Math.hypot(x - p[0], z - p[1]) < 1.66;
}
const air = (draw, travel, direct?: Parameters<typeof scene>[2], options = {}) =>
  scene(draw, travel, direct, { prepareSite: spectralSite, acceptSite: nearWind, ...options });
const paper2 = '#e7d3a8';
const packet = (g, s, i, colour = paper2) => s.held(i, (q) => token(g, q, colour, 0.018, 'paper'));
export const windTakesTheInkArt: WorldIllustration = air(
  (g, s) => {
    const pupil = s.v === 1 ? 1 : s.v === 2 ? 2 : 0,
      lip = ledge(s, -0.055, 0.05, 8e-3),
      sweep = ledge(s, -0.16, -0.03, 0.14);
    const letter = moved(s, 0, [
      [1.26, 1.91, 'u'],
      [2.18, 3.08, lip, 0.04],
      [3.2, 4.52, sweep, 0.018],
      [4.72, 5.62, s.v === 2 ? 0 : 1, 0.023],
      [6.28, 7.51, pupil, 0.016],
    ]);
    token(g, letter, s.n > 5.3 ? '#d1e2ca' : paper2, 0.018, 'paper');
    if (s.n > 2 && s.n < 6.3) {
      const fade2 = ease3(s.n, 2, 2.52) * (1 - ease3(s.n, 5.88, 6.3));
      current(g, [ledge(s, -0.33, 0.13), lip, sweep, letter], s.t, ice4, fade2 * 0.75);
      spark2(g, letter, ease3(s.n, 5.18, 5.95), jade4, 0.032);
    }
  },
  (g, s) => packet(g, s, s.returning ? [0, 1, 2][s.v] : 0, s.returning ? '#d1e2ca' : paper2),
  null,
);
export const finThatHoldsANoteArt: WorldIllustration = air(
  (g, s) => {
    const fin = ledge(s, -0.15, -0.015, 0.035),
      fork = moved(s, 1, [
        [1.38, 1.95, 'y'],
        [7.64, 8.31, 1],
      ]);
    token(g, fork, amber, 0.02, 'fork');
    for (const [i, start, end2] of [
      [0, 2.23, 3.74],
      [1, 5.33, 6.81],
      [2, 6.16, 7.2],
    ]) {
      const phase = ease3(s.n, start, end2);
      if (phase <= 0 || phase >= 1) continue;
      const contact = reach(i === 0 ? s.hand(s.cast.elder) : fork, fin, phase);
      floorRing(
        g,
        contact,
        9e-3 + 0.035 * phase,
        i === 1 ? amber : ice4,
        0.7 * Math.sin(Math.PI * phase),
        0.32,
      );
    }
    if (s.n > 6.72) {
      const shard2 = moved(s, fin, [
        [6.73, 7.23, ledge(s, 0.1, -0.014, 9e-3), 0.032],
        [7.45, 8.62, s.v === 0 ? 1 : 2, 0.021],
      ]);
      const scale = ease3(s.n, 6.72, 7.07);
      const seating = ease3(s.n, 7.45, 8.62);
      token(g, offset3(shard2, 0.01 * seating, -7e-3 * seating), ice4, 0.013 * scale);
      spark2(g, fin, ease3(s.n, 6.73, 7.45), amber, 0.057);
    }
  },
  (g, s) => {
    s.held(1, (q) => token(g, q, amber, 0.02, 'fork'));
    if (s.returning)
      s.held(s.v === 0 ? 1 : 2, (q) => token(g, offset3(q, 0.01, -7e-3), ice4, 0.013));
  },
);
export const featherInTheWindWellArt: WorldIllustration = air(
  (g, s) => {
    const mouth = ledge(s, -0.22, 0.021, 0.028),
      tokenAt = moved(s, 1, [
        [1.22, 1.88, 'y'],
        [7.34, 8.88, 1],
      ]);
    token(g, tokenAt, jade4, 0.018, 'seal');
    const open = ease3(s.n, 1.72, 2.54) * (1 - ease3(s.n, 7.82, 8.62));
    if (open > 0.01) {
      halo(g, mouth, 0.068, ice4, open * 0.82);
      floorRing(g, mouth, 0.055, ice4, open * 0.78, 0.55);
      current(g, [ledge(s, -0.34, 0.06, 7e-3), mouth, tokenAt], s.t, jade4, open * 0.65);
    }
    if (s.n > 5.84 && s.n < 8.32)
      tether2(
        g,
        s.hand(s.actors[s.v === 1 ? 0 : 1]),
        offset3(s.foot(s.cast.beast), 0, -0.035),
        0.013,
        amber,
      );
  },
  (g, s) => s.held(1, (q) => token(g, q, jade4, 0.018, 'seal')),
  (s) => {
    pocketCreature(s, 2, ledge(s, -0.22, 0.021, 0.028), 2.08, 3.04, 7.26, 8.32);
    s.cast.beast.h += 0.075 * Math.sin(Math.PI * ease3(s.n, 2.08, 3.25));
  },
);
export const swordInACrosswindArt: WorldIllustration = air(
  (g, s) => {
    const master = s.hand(s.cast.sage),
      training = moved(s, 2, [
        [1.24, 2.1, 'y'],
        [7.45, 8.25, 2],
      ]);
    token(g, training, jade4, 0.017, 'jade');
    const strength = ease3(s.n, 1.64, 2.73) * (1 - ease3(s.n, 7.42, 8.11));
    const foot = s.foot(s.actors[s.v === 1 ? 1 : 0]);
    for (let i = 0; i < 3; i++) {
      const origin = ledge(s, -0.19, 0.07 * (i - 1), 0.023 + i * 0.023),
        height = 0.086 + 0.026 * i;
      const target = offset3(foot, 0.27 - i * 0.032, -0.02 * i),
        bend = offset3(reach(origin, target, 0.46), -0.021, height);
      current(g, [origin, bend, target], s.t + i * 0.23, ice4, strength * (0.42 + i * 0.15));
    }
    if (s.n > 3.44 && s.n < 7.31)
      tether2(g, master, offset3(foot, 0, -0.022), 0.015 + Math.sin(s.t * 3) * 4e-3, amber);
  },
  (g, s) => s.held(2, (q) => token(g, q, jade4, 0.017, 'jade')),
  (s) => {
    const a = s.actors[s.v === 1 ? 1 : 0],
      gust = ease3(s.n, 2.65, 3.54) * (1 - ease3(s.n, 3.62, 4.63));
    a.z += 0.07 * gust;
    a.h += 0.088 * gust;
  },
);
export const arrowReturnsAroundTheFinArt: WorldIllustration = air(
  (g, s) => {
    const end2 = [0, 1, 2][s.v],
      fin = ledge(s, -0.21, 0.04, 0.027),
      hook = ledge(s, -0.24, -0.13, 0.05);
    const dart = moved(s, 0, [
      [2.17, 2.87, fin, 0.011],
      [2.87, 3.14, hook, 0.024],
      [3.16, 3.87, s.v === 0 ? 'l' : 'r', 8e-3],
      [5.12, 5.83, s.v === 1 ? 1 : 0, 0.022],
      [6.02, 6.65, hook, 0.032],
      [6.66, 7.28, 'u'],
      [7.9, 8.69, end2, 0.011],
    ]);
    token(g, dart, jade4, 0.03, 'arrow');
    const flight3 =
      ease3(s.n, 2.17, 2.45) * (1 - ease3(s.n, 3.65, 3.9)) +
      ease3(s.n, 6.03, 6.25) * (1 - ease3(s.n, 7.08, 7.31));
    if (flight3) current(g, [fin, hook, dart], s.t, ice4, flight3 * 0.73);
    spark2(g, dart, ease3(s.n, 6.54, 7.3), amber, 0.028);
  },
  (g, s) => s.held(s.returning ? s.v : 0, (q) => token(g, q, jade4, 0.03, 'arrow')),
  null,
);
export const blueBreathInABottleArt: WorldIllustration = air(
  (g, s) => {
    const vessel = moved(s, 0, [
      [1.2, 2.05, 'u'],
      [3.21, 3.85, 'e', 0.027],
      [5.18, 6.33, ledge(s, 0.09, -0.05, 0.012), 0.035],
      [7.07, 8.85, s.v, 0.012],
    ]);
    const draw = ease3(s.n, 1.91, 2.74) * (1 - ease3(s.n, 7.05, 7.92));
    const column = offset3(vessel, 0.018 * Math.sin(s.t * 2.9) * draw, -0.066 * draw);
    if (draw > 0.01) {
      const origin = ledge(s, -0.21, 0.02, 0.045);
      current(g, [origin, column, vessel], s.t, ice4, draw);
      halo(g, column, 0.028, ice4, 0.85 * draw);
      oval3(g, column, 4e-3 + 4e-3 * draw, 8e-3 * draw, '#d9e8dd');
    }
    paintProp(g, 'bottle', vessel, 0.02);
    spark2(g, vessel, ease3(s.n, 7.22, 8.3), jade4, 0.044);
  },
  (g, s) => s.held(s.returning ? s.v : 0, (q) => paintProp(g, 'bottle', q, 0.02)),
  null,
);
export const drawingTheLeeSeamArt: WorldIllustration = air(
  (g, s) => {
    const point2 = ledge(s, -0.19, 0.034, 0.018),
      broken = ledge(s, 0.015, -0.065, 0.013),
      fixed = ledge(s, -0.13, -0.1, 0.022);
    const needle = moved(s, 0, [
      [1.55, 2.51, point2, 0.012],
      [3.3, 4.01, 'e', 0.039],
      [5.12, 6.38, fixed, 0.021],
      [7.95, 8.64, 0, 0.012],
    ]);
    token(g, needle, amber, 0.027, 'needle');
    if (s.n > 2 && s.n < 8.1) {
      const turn = ease3(s.n, 5.25, 6.8),
        strength = ease3(s.n, 2, 2.8) * (1 - ease3(s.n, 7.4, 8.1));
      const join = reach(broken, fixed, turn, 0.017 * (1 - turn));
      g.save();
      g.globalAlpha *= strength;
      tether2(g, point2, join, 0.017 * (1 - turn), ice4);
      tether2(g, s.hand(s.actors[s.v === 2 ? 2 : 1]), join, 0.021 * (1 - turn), amber);
      current(g, [ledge(s, -0.29, 0.06, 0.02), point2, join, needle], s.t, ice4, 0.8);
      g.restore();
    }
  },
  (g, s) => s.held(0, (q) => token(g, q, amber, 0.027, 'needle')),
);
export const stepsLeftInTheLeeArt: WorldIllustration = air(
  (g, s) => {
    const mouth = ledge(s, -0.17, -0.03, 0.026),
      strength = ease3(s.n, 1.6, 2.53) * (1 - ease3(s.n, 7.54, 8.63));
    halo(g, mouth, 0.054, violet4, strength * 0.65);
    for (let i = 0; i < 5; i++) {
      const step3 = ease3(s.n, 2.18 + i * 0.45, 3.05 + i * 0.45) * (1 - ease3(s.n, 6.81, 8.21));
      if (!step3) continue;
      const q = reach(mouth, s.p(i % 2 ? 'v' : 'u'), 0.19 + i * 0.15, 0.014 * Math.sin(i * 2));
      g.save();
      g.globalAlpha *= step3 * 0.74;
      frame(g, 'prop-stepWind', offset3(q, i % 2 ? 6e-3 : -6e-3, 0), 0.38, 0.031, 0.9, 0, 0.019);
      g.restore();
    }
    if (s.n > 7.42) {
      const size = ease3(s.n, 7.42, 7.86),
        record = moved(s, mouth, [[7.5, 8.76, s.v === 1 ? 1 : 0, 0.023]]);
      token(g, record, violet4, 0.017 * size, 'paper');
    }
  },
  (g, s) => {
    if (s.returning) s.held(s.v === 1 ? 1 : 0, (q) => token(g, q, violet4, 0.017, 'paper'));
  },
  (s) => {
    pocketCreature(s, 2, ledge(s, -0.17, -0.03, 0.026), 2.17, 3.07, 7.18, 8.5);
    s.cast.mirror.alpha = (s.cast.mirror.alpha ?? 1) * 0.82;
  },
);
