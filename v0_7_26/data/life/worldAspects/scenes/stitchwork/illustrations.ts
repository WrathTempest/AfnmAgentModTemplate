import type {
  WorldIllustration,
  WorldComposition,
} from '../../../../../types/worldSceneIllustration';
import {
  apparition,
  arc,
  base,
  bezier,
  blinking,
  breath,
  center,
  curveAt,
  end,
  film,
  glow,
  gold5,
  held,
  ink2,
  knot,
  landmark,
  lavender,
  mix2,
  moveTo,
  off,
  paintSprite,
  part,
  prop,
  relic,
  run,
  scatter,
  shock,
  src,
  standAt,
  story,
  tether,
  tints,
  violet3,
  warm,
  waterRing,
  white4,
} from '../shared/drawing';

function slateEdge(site) {
  const host = center(site.cell),
    tile = center(site.feature),
    o = mix2(host, tile, 0.73);
  return {
    ...site,
    x: o[0],
    z: o[1],
    project(f, l) {
      return [o[0] + 0.64 * f, o[1] + 0.41 * l + 0.07 * f];
    },
  };
}
const needleGear = (g, s) => {
  held(g, s, 0, 'loom', 0.023);
  if (s.returning) held(g, s, 1, 'needle', 0.023, -0.48);
};
function seamFace(g: WorldComposition, c, mouth, front = false) {
  if (mouth <= 0) return;
  if (front) glow(g, off(c, 0, 0.012 * mouth), 0.044 * mouth, lavender, 0.42);
  else paintSprite(g, 'tornSeam', c, 0.08 * mouth, Math.PI / 2 - 0.45, 0.197 * mouth);
}
export const westSeamCrossingArt: WorldIllustration = story({
  prepareSite: slateEdge,
  gear: needleGear,
  stage(a, s) {
    const caught = s.window(4.64, 5.3, 6.67, 7.58);
    if (caught <= 0) return;
    const c = s.point('C'),
      drift = part(s.p, 4.64, 7.58),
      spot = off(c, 0.016 - 0.027 * drift, 6e-3 + 0.015 * Math.sin(Math.PI * drift));
    a[1].h *= 1 - caught;
    standAt(s, 1, spot, caught);
    a[1].noGroundShadow = caught > 0.25;
  },
  terrain(g, s) {
    const c = s.point('C'),
      mouth = s.window(0.72, 1.91, 7.25, 8.56),
      d = 0.078 * mouth,
      w = 0.029 * mouth;
    seamFace(g, c, mouth);
    if (mouth > 1e-3) {
      g.save();
      g.translate(...c);
      g.rotate(-0.45);
      for (let i = 0; i < 4; i++) {
        const x = d * (-0.45 + i * 0.3),
          z = w * (0.75 - 0.07 * Math.abs(i - 1.5)),
          tight = s.at(2.05 + i * 0.32, 2.66 + i * 0.32),
          breakage = i === 2 ? s.window(4.68, 5.03, 6.68, 7.16) : 0;
        if (tight <= 0) continue;
        const a = [x, -z],
          b = [x + 0.013 * mouth, z];
        bezier(
          g,
          a,
          off(a, 4e-3, -4e-3),
          off(b, -6e-3, -0.022 * (1 - tight)),
          mix2(a, b, tight * (1 - breakage)),
          i % 2 ? warm : lavender,
          25e-4,
        );
      }
      g.restore();
    }
  },
  draw(g, s) {
    const c = s.point('C'),
      loom = s.hand(s.cast.weaver),
      h = s.hand(s.cast.scout),
      mouth = s.window(0.72, 1.91, 7.25, 8.56);
    seamFace(g, c, mouth, true);
    held(g, s, 0, 'loom', 0.023);
    const find = s.at(2.93, 3.77),
      needle0 = arc(off(c, 0.025, -2e-3), h, find, 0.022),
      throwAt = s.at(5.67, 6.46),
      returnAt = s.at(7.05, 8.22);
    const n = arc(arc(needle0, off(c, -0.01, 0.012), throwAt, 0.054), h, returnAt, 0.025);
    if (s.p > 2.65) {
      relic(g, 'needle', n, 0.023 * s.at(2.65, 3.14), -0.48 + Math.sin(Math.PI * throwAt) * 2.4);
    }
    if (s.p > 2 && s.p < 8.3) {
      const tip = off(c, -0.026, 0.012);
      let recipient = mix2(loom, tip, s.at(2, 2.7));
      recipient = mix2(recipient, h, s.window(4.77, 5.38, 7.44, 7.94));
      g.save();
      g.globalAlpha *= s.window(2, 2.4, 7.8, 8.3);
      tether(g, loom, recipient, s.at(6.31, 7.45), '#e4ba89', 21e-4);
      g.restore();
    }
    scatter(g, off(c, 0.012, 0), part(s.p, 4.67, 5.26), lavender, 6, 0.037);
    waterRing(g, c, part(s.p, 7.59, 8.65), 0.045, lavender);
  },
});
const { violet: violet2, gold: gold4, white: white3, red: red3 } = tints;
export const stitchworkSealAndCountersignArt: WorldIllustration = run({
  place: 'strand',
  props: [
    prop(
      'tablet',
      0.019,
      0,
      [1, 0, 1],
      [
        {
          from: { hand: 'scribe' },
          moves: [
            { end: 1.4, to: { hand: 'scribe' }, start: 0 },
            { end: 2.2, to: 'o', arc: 0.022, start: 1.4 },
            { end: 3.31, to: 'mid', start: 2.2 },
            { end: 4.43, to: 'mid', start: 3.31 },
            { end: 5.54, to: 'e', start: 4.43 },
            { end: 6.43, to: { hand: 'rider' }, arc: 0.027, start: 5.54 },
            { end: 10, to: { hand: 'rider' }, start: 6.43 },
          ],
        },
        {
          from: { hand: 'scribe' },
          moves: [
            { end: 1.55, to: { hand: 'scribe' }, start: 0 },
            { end: 2.4, to: 'o', arc: 0.021, start: 1.55 },
            { end: 3.61, to: 'e', start: 2.4 },
            { end: 4.76, to: 'mid', start: 3.61 },
            { end: 5.88, to: 'o', start: 4.76 },
            { end: 6.53, to: { hand: 'scribe' }, arc: 0.03, start: 5.88 },
            { end: 10, to: { hand: 'scribe' }, start: 6.53 },
          ],
        },
        {
          from: { hand: 'scribe' },
          moves: [
            { end: 1.55, to: { hand: 'scribe' }, start: 0 },
            { end: 2.35, to: 'o', arc: 0.02, start: 1.55 },
            { end: 3.45, to: 'e', start: 2.35 },
            { end: 4.58, to: 'mid', start: 3.45 },
            { end: 5.77, to: 'e', start: 4.58 },
            { end: 7.14, to: { hand: 'rider' }, arc: 0.026, start: 5.77 },
            { end: 10, to: { hand: 'rider' }, start: 7.14 },
          ],
        },
      ],
    ),
    prop(
      'seal',
      0.014,
      1,
      [0, 1, 0],
      [
        {
          from: { hand: 'rider' },
          moves: [
            { end: 4.4, to: { hand: 'rider' }, start: 0 },
            { end: 5.56, to: 'e', arc: 0.032, start: 4.4 },
            { end: 6.67, to: 'mid', start: 5.56 },
            { end: 7.63, to: 'o', start: 6.67 },
            { end: 8.31, to: { hand: 'scribe' }, arc: 0.03, start: 7.63 },
            { end: 10, to: { hand: 'scribe' }, start: 8.31 },
          ],
        },
        {
          from: { hand: 'rider' },
          moves: [
            { end: 4.2, to: { hand: 'rider' }, start: 0 },
            { end: 5.5, to: 'mid', arc: 0.047, start: 4.2 },
            { end: 6.7, to: 'e', start: 5.5 },
            { end: 7.55, to: { hand: 'rider' }, arc: 0.021, start: 6.7 },
            { end: 10, to: { hand: 'rider' }, start: 7.55 },
          ],
        },
        {
          from: { hand: 'rider' },
          moves: [
            { end: 4.3, to: { hand: 'rider' }, start: 0 },
            { end: 5.45, to: 'e', arc: 0.024, start: 4.3 },
            { end: 6.6, to: 'o', start: 5.45 },
            { end: 7.7, to: { hand: 'scribe' }, arc: 0.029, start: 6.6 },
            { end: 10, to: { hand: 'scribe' }, start: 7.7 },
          ],
        },
      ],
    ),
  ],
  stage(a, s) {
    const relay = mix2(
      landmark(s.site, 'source'),
      landmark(s.site, 'mouth'),
      s.v === 1 ? 0.47 : 0.79,
    );
    moveTo(
      a,
      s,
      1,
      off(relay, 0.025, 0.025),
      s.window(3.02, 3.76, 6.72, 7.63),
      s.v === 1 ? 0.012 : 0.068,
    );
  },
  fx(g, s, m) {
    knot(g, s, s.hand(s.cast.scribe), m[0], 1.53, 3.63, gold4, 7e-3);
    for (const t of [2.68, 3.65, 5.52]) breath(g, s, m.O, m[0], t, t + 0.55, violet2, 0.012);
    for (const t of [6.24, 6.89, 7.41]) breath(g, s, m.E, m[1], t, t + 0.43, gold4, 9e-3);
  },
});
export const stitchworkPuppetChangesHandsArt: WorldIllustration = run({
  place: 'strand',
  props: [
    prop(
      'loom',
      0.024,
      0,
      [1, 0, 1],
      [
        {
          from: { hand: 'weaver' },
          moves: [
            { end: 3, to: { hand: 'weaver' }, start: 0 },
            { end: 4.22, to: 'mid', arc: 0.04, start: 3 },
            { end: 5.6, to: { hand: 'forgemaster' }, arc: 0.042, start: 4.22 },
            { end: 10, to: { hand: 'forgemaster' }, start: 5.6 },
          ],
        },
        {
          from: { hand: 'weaver' },
          moves: [
            { end: 3.2, to: { hand: 'weaver' }, start: 0 },
            { end: 4.12, to: 'e', arc: 0.04, start: 3.2 },
            { end: 5.4, to: { hand: 'forgemaster' }, arc: 0.035, start: 4.12 },
            { end: 6.85, to: { hand: 'weaver' }, arc: 0.051, start: 5.4 },
            { end: 10, to: { hand: 'weaver' }, start: 6.85 },
          ],
        },
        {
          from: { hand: 'weaver' },
          moves: [
            { end: 3.3, to: { hand: 'weaver' }, start: 0 },
            { end: 4.55, to: 'air', arc: 0.058, start: 3.3 },
            { end: 6.1, to: { hand: 'forgemaster' }, arc: 0.043, start: 4.55 },
            { end: 10, to: { hand: 'forgemaster' }, start: 6.1 },
          ],
        },
      ],
    ),
  ],
  stage(a, s) {
    a[2].look = s.v === 1 ? 'weaver' : 'forgemaster';
    apparition(a, s, 2, landmark(s.site, 'mouth'), 1.65, 2.57, 6.71, 7.6);
    a[2].alpha = (a[2].alpha ?? 1) * 0.79;
  },
  fx(g, s, m) {
    const h = s.hand(s.cast.mirror);
    knot(g, s, m[0], h, 1.9, 7.36, violet2, -0.019);
    knot(g, s, s.hand(s.actors[s.v === 1 ? 0 : 1]), h, 3.43, 5.67, red3, 0.022);
    for (const t of [3.35, 4.12, 5.18, 6.29]) breath(g, s, m[0], h, t, t + 0.56, gold4, 0.019);
  },
});
export const stitchworkMovingKeywayArt: WorldIllustration = run({
  place: 'plate',
  props: [
    prop(
      'needle',
      0.022,
      0,
      [1, 0, 1],
      [
        {
          from: { hand: 'calligrapher' },
          moves: [
            { end: 2, to: { hand: 'calligrapher' }, start: 0 },
            { end: 3, to: 'o', arc: 0.021, start: 2 },
            { end: 4.28, to: 'e', arc: 0.045, start: 3 },
            { end: 5.45, to: 'mid', arc: 0.048, start: 4.28 },
            { end: 6.41, to: 'e', arc: 0.026, start: 5.45 },
            { end: 7.5, to: { hand: 'scout' }, arc: 0.043, start: 6.41 },
            { end: 10, to: { hand: 'scout' }, start: 7.5 },
          ],
        },
        {
          from: { hand: 'calligrapher' },
          moves: [
            { end: 2, to: { hand: 'calligrapher' }, start: 0 },
            { end: 3.12, to: 'e', arc: 0.028, start: 2 },
            { end: 4.29, to: 'west', arc: 0.055, start: 3.12 },
            { end: 5.37, to: 'mid', arc: 0.064, start: 4.29 },
            { end: 6.46, to: 'o', arc: 0.033, start: 5.37 },
            { end: 7.63, to: { hand: 'calligrapher' }, arc: 0.047, start: 6.46 },
            { end: 10, to: { hand: 'calligrapher' }, start: 7.63 },
          ],
        },
        {
          from: { hand: 'calligrapher' },
          moves: [
            { end: 2, to: { hand: 'calligrapher' }, start: 0 },
            { end: 3.02, to: 'mid', arc: 0.033, start: 2 },
            { end: 4.11, to: 'o', arc: 0.029, start: 3.02 },
            { end: 5.27, to: 'east', arc: 0.059, start: 4.11 },
            { end: 6.43, to: 'e', arc: 0.038, start: 5.27 },
            { end: 7.42, to: { hand: 'scout' }, arc: 0.057, start: 6.43 },
            { end: 10, to: { hand: 'scout' }, start: 7.42 },
          ],
        },
      ],
      { angle: -0.54 },
    ),
    prop(
      'pairedSeal',
      0.018,
      null,
      [1, 0, 1],
      [
        {
          from: 'mid',
          moves: [
            { end: 2.4, to: 'mid', start: 0 },
            { end: 3.27, to: 'e', start: 2.4 },
            { end: 4.49, to: 'o', start: 3.27 },
            { end: 5.57, to: 'e', start: 4.49 },
            { end: 6.4, to: 'e', start: 5.57 },
            { end: 7.5, to: { hand: 'scout' }, arc: 0.043, start: 6.4 },
            { end: 10, to: { hand: 'scout' }, start: 7.5 },
          ],
        },
        {
          from: 'o',
          moves: [
            { end: 2.4, to: 'o', start: 0 },
            { end: 3.37, to: 'west', start: 2.4 },
            { end: 4.57, to: 'mid', start: 3.37 },
            { end: 5.5, to: 'o', start: 4.57 },
            { end: 6.4, to: 'o', start: 5.5 },
            { end: 7.63, to: { hand: 'calligrapher' }, arc: 0.047, start: 6.4 },
            { end: 10, to: { hand: 'calligrapher' }, start: 7.63 },
          ],
        },
        {
          from: 'e',
          moves: [
            { end: 2.3, to: 'e', start: 0 },
            { end: 3.32, to: 'o', start: 2.3 },
            { end: 4.35, to: 'east', start: 3.32 },
            { end: 5.46, to: 'mid', start: 4.35 },
            { end: 6.4, to: 'e', start: 5.46 },
            { end: 7.42, to: { hand: 'scout' }, arc: 0.057, start: 6.4 },
            { end: 10, to: { hand: 'scout' }, start: 7.42 },
          ],
        },
      ],
      { show: 1.98 },
    ),
  ],
  fx(g, s, m) {
    for (const t of [2.04, 3.28, 4.49, 5.67, 6.41])
      waterRing(g, m[1], s.at(t, t + 0.55), 0.035, gold4);
    knot(g, s, m[0], m[1], 5.48, 6.58, violet2, 5e-3);
    shock(g, s, m[1], 6.44, white3, 0.073);
  },
});
export const stitchworkRidgeHoldsTheSleeveArt: WorldIllustration = run({
  place: 'ridge',
  props: [
    prop(
      'sword',
      0.036,
      0,
      [0, 1, 0],
      [
        {
          from: { hand: 'rider' },
          moves: [
            { end: 2.3, to: { hand: 'rider' }, start: 0 },
            { end: 3.18, to: 'lip', arc: 0.021, start: 2.3 },
            { end: 6.32, to: 'lip', start: 3.18 },
            { end: 7.12, to: { hand: 'rider' }, arc: 0.045, start: 6.32 },
            { end: 10, to: { hand: 'rider' }, start: 7.12 },
          ],
        },
        {
          from: { hand: 'rider' },
          moves: [
            { end: 2.23, to: { hand: 'rider' }, start: 0 },
            { end: 3.16, to: 'lip', arc: 0.025, start: 2.23 },
            { end: 5.89, to: 'lip', start: 3.16 },
            { end: 6.64, to: { hand: 'hunter' }, arc: 0.048, start: 5.89 },
            { end: 10, to: { hand: 'hunter' }, start: 6.64 },
          ],
        },
        {
          from: { hand: 'rider' },
          moves: [
            { end: 2.26, to: { hand: 'rider' }, start: 0 },
            { end: 3.25, to: 'lip', arc: 0.025, start: 2.26 },
            { end: 6.02, to: 'lip', start: 3.25 },
            { end: 6.7, to: 'air', arc: 0.049, start: 6.02 },
            { end: 7.5, to: { hand: 'rider' }, arc: 0.043, start: 6.7 },
            { end: 10, to: { hand: 'rider' }, start: 7.5 },
          ],
        },
      ],
      { angle: -0.71 },
    ),
    prop('needle', 0.021, 1, 1, [{ from: { hand: 'hunter' } }]),
  ],
  stage(a, s) {
    moveTo(
      a,
      s,
      0,
      off(landmark(s.site, 'source'), -0.016, 0.018),
      s.window(2.69, 3.28, 5.95, 6.72),
      0,
    );
  },
  fx(g, s, m) {
    const lip = m.O,
      lift = s.window(2.29, 3.05, 6.02, 6.67);
    knot(g, s, s.hand(s.cast.rider), lip, 2.62, 6.45, '#c69687', 4e-3);
    if (lift > 0) {
      for (const side of [-1, 1]) {
        const q = off(lip, side * (6e-3 + 0.014 * (1 - lift)), 0);
        ink2(g, [off(q, side * 0.016, -0.022), q, off(q, side * 8e-3, 0.011)], '#898097', 23e-4);
      }
    }
    for (const t of [3.46, 4.64, 5.89]) {
      breath(g, s, m[1], lip, t, t + 0.32, gold4, 0.018);
      shock(g, s, lip, t + 0.29, white3, 0.037);
    }
  },
});
export const stitchworkBellInASilkNetArt: WorldIllustration = run({
  place: 'strand',
  props: [
    prop('loom', 0.021, 0, 0, [{ from: { hand: 'weaver' } }]),
    prop(
      'bell',
      0.025,
      1,
      [1, 0, 1],
      [
        {
          from: { hand: 'invoker' },
          moves: [
            { end: 1.35, to: { hand: 'invoker' }, start: 0 },
            { end: 2.33, to: 'mid', arc: 0.026, start: 1.35 },
            { end: 3.52, to: 'low', start: 2.33 },
            { end: 4.62, to: 'o', arc: 0.071, start: 3.52 },
            { end: 5.78, to: 'e', arc: 0.059, start: 4.62 },
            { end: 6.83, to: 'mid', arc: 0.032, start: 5.78 },
            { end: 7.83, to: { hand: 'invoker' }, arc: 0.034, start: 6.83 },
            { end: 10, to: { hand: 'invoker' }, start: 7.83 },
          ],
        },
        {
          from: { hand: 'invoker' },
          moves: [
            { end: 1.42, to: { hand: 'invoker' }, start: 0 },
            { end: 2.36, to: 'mid', arc: 0.022, start: 1.42 },
            { end: 3.48, to: 'east', start: 2.36 },
            { end: 4.7, to: 'e', arc: 0.045, start: 3.48 },
            { end: 5.7, to: 'o', arc: 0.044, start: 4.7 },
            { end: 6.85, to: 'mid', arc: 0.037, start: 5.7 },
            { end: 7.84, to: { hand: 'weaver' }, arc: 0.044, start: 6.85 },
            { end: 10, to: { hand: 'weaver' }, start: 7.84 },
          ],
        },
        {
          from: { hand: 'invoker' },
          moves: [
            { end: 1.25, to: { hand: 'invoker' }, start: 0 },
            { end: 2.29, to: 'mid', arc: 0.034, start: 1.25 },
            { end: 3.45, to: 'west', start: 2.29 },
            { end: 4.51, to: 'e', arc: 0.062, start: 3.45 },
            { end: 5.77, to: 'o', arc: 0.059, start: 4.51 },
            { end: 6.76, to: 'mid', arc: 0.05, start: 5.77 },
            { end: 7.79, to: { hand: 'invoker' }, arc: 0.048, start: 6.76 },
            { end: 10, to: { hand: 'invoker' }, start: 7.79 },
          ],
        },
      ],
    ),
    prop(
      'rings',
      0.013,
      null,
      null,
      [
        {
          from: 'mid',
          moves: [
            { end: 3.04, to: 'mid', start: 0 },
            { end: 3.82, to: 'east', arc: 0.052, start: 3.04 },
            { end: 4.96, to: 'e', start: 3.82 },
            { end: 5.79, to: 'o', arc: 0.058, start: 4.96 },
            { end: 6.83, to: 'mid', arc: 0.052, start: 5.79 },
            { end: 10, to: 'mid', start: 6.83 },
          ],
        },
        {
          from: 'mid',
          moves: [
            { end: 3.04, to: 'mid', start: 0 },
            { end: 3.8, to: 'west', arc: 0.056, start: 3.04 },
            { end: 5.04, to: 'o', start: 3.8 },
            { end: 5.84, to: 'e', arc: 0.046, start: 5.04 },
            { end: 6.85, to: 'mid', arc: 0.053, start: 5.84 },
            { end: 10, to: 'mid', start: 6.85 },
          ],
        },
        {
          from: 'mid',
          moves: [
            { end: 3.04, to: 'mid', start: 0 },
            { end: 3.86, to: 'low', arc: 0.024, start: 3.04 },
            { end: 4.9, to: 'o', start: 3.86 },
            { end: 5.89, to: 'e', arc: 0.053, start: 4.9 },
            { end: 6.76, to: 'mid', arc: 0.048, start: 5.89 },
            { end: 10, to: 'mid', start: 6.76 },
          ],
        },
      ],
      { show: 3.03, hide: 6.86 },
    ),
  ],
  fx(g, s, m) {
    knot(g, s, m[0], m[1], 3.06, 7.25, violet2, 0.024);
    knot(g, s, m.E, m[2], 3.22, 6.85, gold4, 0.018);
    for (const t of [4.45, 5.59, 6.76]) {
      waterRing(g, m[1], s.at(t, t + 0.71), 0.058, gold4);
      waterRing(g, m[2], s.at(t + 0.14, t + 0.83), 0.046, violet2);
    }
  },
});
export const stitchworkDisciplesOnOppositePlatesArt: WorldIllustration = run({
  place: 'plate',
  props: [
    prop(
      'lantern',
      0.022,
      0,
      [1, 0, 1],
      [
        {
          from: { hand: 'scout' },
          moves: [
            { end: 2, to: { hand: 'scout' }, start: 0 },
            { end: 3.15, to: 'o', arc: 0.021, start: 2 },
            { end: 4.22, to: { hand: 'rider' }, arc: 0.063, start: 3.15 },
            { end: 5.23, to: 'e', arc: 0.034, start: 4.22 },
            { end: 6.28, to: { hand: 'scout' }, arc: 0.056, start: 5.23 },
            { end: 7.63, to: { hand: 'rider' }, arc: 0.041, start: 6.28 },
            { end: 10, to: { hand: 'rider' }, start: 7.63 },
          ],
        },
        {
          from: { hand: 'scout' },
          moves: [
            { end: 2, to: { hand: 'scout' }, start: 0 },
            { end: 3.1, to: 'e', arc: 0.028, start: 2 },
            { end: 4.31, to: { hand: 'rider' }, arc: 0.063, start: 3.1 },
            { end: 5.36, to: 'o', arc: 0.03, start: 4.31 },
            { end: 6.56, to: { hand: 'scout' }, arc: 0.06, start: 5.36 },
            { end: 10, to: { hand: 'scout' }, start: 6.56 },
          ],
        },
        {
          from: { hand: 'scout' },
          moves: [
            { end: 2, to: { hand: 'scout' }, start: 0 },
            { end: 3.1, to: 'mid', arc: 0.029, start: 2 },
            { end: 4.28, to: { hand: 'rider' }, arc: 0.051, start: 3.1 },
            { end: 5.43, to: 'o', arc: 0.033, start: 4.28 },
            { end: 6.66, to: 'e', arc: 0.059, start: 5.43 },
            { end: 7.7, to: { hand: 'rider' }, arc: 0.037, start: 6.66 },
            { end: 10, to: { hand: 'rider' }, start: 7.7 },
          ],
        },
      ],
    ),
  ],
  stage(a, s) {
    for (const i of [0, 1]) {
      const phase = s.v === 1 ? 1 - i : i,
        turn = s.window(
          2.26 + phase * 0.67,
          3.05 + phase * 0.67,
          6.13 + phase * 0.4,
          7.2 + phase * 0.38,
        );
      const at3 = mix2(landmark(s.site, 'source'), landmark(s.site, 'mouth'), i ? 0.83 : 0.22);
      moveTo(a, s, i, off(at3, i ? 0.015 : -0.015, i ? -0.023 : 0.028), turn, 0);
    }
  },
  fx(g, s, m) {
    for (const [i, t] of [2.5, 3.46, 4.42, 5.43, 6.52].entries()) {
      const q = i % 2 ? m.E : m.O;
      breath(g, s, m[0], q, t, t + 0.47, gold4, 0.017);
      waterRing(g, q, s.at(t + 0.39, t + 0.99), 0.048, violet2);
    }
    knot(g, s, m.O, m.E, 5.78, 7.1, white3, 3e-3);
  },
});
export const stitchworkScabbardInTheKnotArt: WorldIllustration = run({
  place: 'strand',
  props: [
    prop(
      'sword',
      0.041,
      0,
      [0, 1, 0],
      [
        {
          from: { hand: 'rider' },
          moves: [
            { end: 2.2, to: { hand: 'rider' }, start: 0 },
            { end: 3.12, to: 'o', arc: 0.028, start: 2.2 },
            { end: 4.5, to: 'o', start: 3.12 },
            { end: 5.15, to: 'e', start: 4.5 },
            { end: 6.29, to: 'east', arc: 0.054, start: 5.15 },
            { end: 7.35, to: { hand: 'rider' }, arc: 0.067, start: 6.29 },
            { end: 10, to: { hand: 'rider' }, start: 7.35 },
          ],
        },
        {
          from: { hand: 'rider' },
          moves: [
            { end: 2.24, to: { hand: 'rider' }, start: 0 },
            { end: 3.14, to: 'o', arc: 0.028, start: 2.24 },
            { end: 4.23, to: 'mid', start: 3.14 },
            { end: 5.18, to: 'e', start: 4.23 },
            { end: 6.28, to: 'air', arc: 0.067, start: 5.18 },
            { end: 7.23, to: { hand: 'weaver' }, arc: 0.048, start: 6.28 },
            { end: 10, to: { hand: 'weaver' }, start: 7.23 },
          ],
        },
        {
          from: { hand: 'rider' },
          moves: [
            { end: 2, to: { hand: 'rider' }, start: 0 },
            { end: 3.1, to: 'e', arc: 0.03, start: 2 },
            { end: 4.61, to: 'e', start: 3.1 },
            { end: 5.32, to: 'o', start: 4.61 },
            { end: 6.12, to: 'west', arc: 0.049, start: 5.32 },
            { end: 7.34, to: { hand: 'rider' }, arc: 0.044, start: 6.12 },
            { end: 10, to: { hand: 'rider' }, start: 7.34 },
          ],
        },
      ],
      { angle: -0.5, spin: 2.2 },
    ),
    prop('needle', 0.019, 1, 1, [{ from: { hand: 'weaver' } }]),
  ],
  fx(g, s, m) {
    for (let i = 0; i < 3; i++) {
      const start = 2.77 + i * 0.18,
        dx = (i - 1) * 8e-3;
      knot(g, s, off(m.O, dx, 0), m[0], start, 5.62 + i * 0.18, violet2, -0.022 + i * 0.012);
    }
    for (const t of [4.53, 5.03, 5.59]) breath(g, s, m.O, m.E, t, t + 0.55, gold4, 0.021);
    shock(g, s, m[0], 6.04, white3, 0.066);
  },
});
export const stitchworkAncestorOnTheWrongPlateArt: WorldIllustration = run({
  place: 'plate',
  props: [
    prop(
      'seal',
      0.019,
      0,
      [0, 1, 0],
      [
        {
          from: { hand: 'scribe' },
          moves: [
            { end: 1.4, to: { hand: 'scribe' }, start: 0 },
            { end: 2.2, to: 'o', arc: 0.025, start: 1.4 },
            { end: 4.9, to: 'o', start: 2.2 },
            { end: 5.76, to: 'mid', arc: 0.033, start: 4.9 },
            { end: 6.57, to: 'e', arc: 0.042, start: 5.76 },
            { end: 7.8, to: { hand: 'scribe' }, arc: 0.034, start: 6.57 },
            { end: 10, to: { hand: 'scribe' }, start: 7.8 },
          ],
        },
        {
          from: { hand: 'scribe' },
          moves: [
            { end: 1.4, to: { hand: 'scribe' }, start: 0 },
            { end: 2.2, to: 'o', arc: 0.025, start: 1.4 },
            { end: 5, to: 'o', start: 2.2 },
            { end: 5.88, to: 'e', arc: 0.046, start: 5 },
            { end: 7.56, to: { hand: 'sage' }, arc: 0.04, start: 5.88 },
            { end: 10, to: { hand: 'sage' }, start: 7.56 },
          ],
        },
        {
          from: { hand: 'scribe' },
          moves: [
            { end: 1.4, to: { hand: 'scribe' }, start: 0 },
            { end: 2.2, to: 'o', arc: 0.025, start: 1.4 },
            { end: 5, to: 'o', start: 2.2 },
            { end: 5.85, to: 'mid', arc: 0.038, start: 5 },
            { end: 6.78, to: 'e', arc: 0.043, start: 5.85 },
            { end: 7.79, to: { hand: 'scribe' }, arc: 0.048, start: 6.78 },
            { end: 10, to: { hand: 'scribe' }, start: 7.79 },
          ],
        },
      ],
    ),
    prop(
      'pairedSeal',
      0.019,
      1,
      [1, 0, 1],
      [
        {
          from: { hand: 'sage' },
          moves: [
            { end: 1.58, to: { hand: 'sage' }, start: 0 },
            { end: 2.49, to: 'e', arc: 0.025, start: 1.58 },
            { end: 5.1, to: 'e', start: 2.49 },
            { end: 5.9, to: 'mid', arc: 0.034, start: 5.1 },
            { end: 6.65, to: 'o', arc: 0.033, start: 5.9 },
            { end: 7.91, to: { hand: 'sage' }, arc: 0.036, start: 6.65 },
            { end: 10, to: { hand: 'sage' }, start: 7.91 },
          ],
        },
        {
          from: { hand: 'sage' },
          moves: [
            { end: 1.58, to: { hand: 'sage' }, start: 0 },
            { end: 2.49, to: 'e', arc: 0.025, start: 1.58 },
            { end: 5.1, to: 'e', start: 2.49 },
            { end: 5.88, to: 'o', arc: 0.045, start: 5.1 },
            { end: 7.83, to: { hand: 'scribe' }, arc: 0.048, start: 5.88 },
            { end: 10, to: { hand: 'scribe' }, start: 7.83 },
          ],
        },
        {
          from: { hand: 'sage' },
          moves: [
            { end: 1.58, to: { hand: 'sage' }, start: 0 },
            { end: 2.49, to: 'e', arc: 0.025, start: 1.58 },
            { end: 4.91, to: 'e', start: 2.49 },
            { end: 5.86, to: 'mid', arc: 0.039, start: 4.91 },
            { end: 6.78, to: 'o', arc: 0.043, start: 5.86 },
            { end: 7.94, to: { hand: 'sage' }, arc: 0.036, start: 6.78 },
            { end: 10, to: { hand: 'sage' }, start: 7.94 },
          ],
        },
      ],
    ),
  ],
  stage(a, s) {
    a[2].look = s.p < 5.67 ? 'hunter' : 'elder';
    apparition(
      a,
      s,
      2,
      mix2(landmark(s.site, 'source'), landmark(s.site, 'mouth'), 0.54),
      1.92,
      2.78,
      7.16,
      7.85,
    );
    a[2].alpha = (a[2].alpha ?? 1) * (1 - 0.99 * s.window(5.27, 5.6, 5.74, 6.1));
  },
  fx(g, s, m) {
    knot(g, s, m[0], m[1], 2.05, 7.21, gold4, 0.017);
    for (const t of [2.32, 3.44, 5.37, 6.11]) {
      breath(
        g,
        s,
        m[t < 4 ? 0 : 1],
        s.hand(s.cast.mirror),
        t,
        t + 0.66,
        t < 4 ? red3 : gold4,
        0.031,
      );
    }
    shock(g, s, mix2(m.O, m.E, 0.5), 5.62, violet2, 0.065);
  },
});
const beadGear = (g, s) => {
  held(g, s, 0, 'loom', 0.023);
  if (s.returning) held(g, s, 1, 'pairedSeal', 0.021);
};
export const stitchworkShadowOnTheStrandArt: WorldIllustration = film({
  place: 'strand',
  gear: beadGear,
  stage(a, s) {
    const u = s.window(1.7, 2.36, 6.72, 7.52);
    a[2].look = 'scout';
    a[2].alpha = u * 0.72;
    a[2].sword = void 0;
    const pace = [0.27, 0.59, 0.87][s.v],
      source = src(s),
      far = end(s);
    const route2 = curveAt(s, [
      [0, source],
      [1.8, source],
      [3.2, mix2(source, far, pace), 0.035],
      [4.32, far, 0.018],
      [5.12, mix2(source, far, 0.26), 0.037],
      [6.1, far, 0.032],
      [7.45, source],
      [10, source],
    ]);
    moveTo(a, s, 2, route2, 1, 0);
    a[2].noGroundShadow = true;
  },
  draw(g, s) {
    held(g, s, 0, 'loom', 0.023);
    const first = src(s),
      last = end(s);
    const glider = base(s, 2),
      hand = s.hand(s.cast.scout),
      loom = s.hand(s.cast.weaver);
    for (let j = 0; j < 3; j++)
      breath(g, s, loom, first, 1.1 + j * 0.24, 1.65 + j * 0.24, violet3, 0.014);
    knot(g, s, loom, glider, 2.8, 6.66, violet3, s.v === 1 ? 9e-3 : 0.027);
    for (const t of [3.16, 4.45, 5.5]) breath(g, s, first, last, t, t + 0.6, white4, 0.025);
    if (s.p > 4.36) {
      const seal = curveAt(s, [
        [4.36, glider],
        [5.37, last, 0.025],
        [6.1, first, 0.06],
        [7.01, hand, 0.035],
        [10, hand],
      ]);
      relic(g, 'pairedSeal', seal, 0.021 * s.at(4.36, 4.61));
      blinking(g, s, seal, 4.38, 7.16, gold5, 0.019);
    }
    shock(g, s, first, 6.56, violet3, 0.056);
  },
});
