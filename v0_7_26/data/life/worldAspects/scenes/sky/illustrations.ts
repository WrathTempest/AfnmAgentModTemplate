import type { WorldIllustration } from '../../../../../types/worldSceneIllustration';
import {
  apparition,
  arc,
  aura,
  base,
  bezier,
  blinking,
  breath,
  center,
  curveAt,
  end,
  film,
  held,
  ink2,
  knot,
  landmark,
  mix2,
  moveTo,
  off,
  part,
  pitch2,
  prop,
  relic,
  run,
  scatter,
  shock,
  shorelineAt,
  sky4,
  spark,
  src,
  story,
  tints,
  warm,
  waterRing,
  white4,
} from '../shared/drawing';

function skyLip(site) {
  const cell = site.cell,
    dir = cell.near.indexOf(site.feature),
    lip = shorelineAt(cell, dir),
    mid = center(cell);
  const rim2 = [lip[0], lip[1] / pitch2],
    vec2 = [rim2[0] - mid[0], rim2[1] - mid[1]],
    n = Math.hypot(...vec2) || 1;
  const nx = vec2[0] / n,
    nz = vec2[1] / n,
    sign = -nz < 0 ? -1 : 1,
    tx = -nz * sign,
    tz = nx * sign;
  const x = rim2[0] - 0.19 * nx,
    z = rim2[1] - 0.19 * nz;
  return {
    ...site,
    x,
    z,
    rim: rim2,
    nx,
    nz,
    project(f, l) {
      return [x + tx * f * 0.52 + nx * l * 0.31, z + tz * f * 0.52 + nz * l * 0.31];
    },
  };
}
const starGear = (g, s) => {
  held(g, s, 1, 'lantern', 0.026);
  if (s.returning) held(g, s, 0, 'star', 0.017);
};
function flightStation(s, f, l) {
  const { rim: rim2, nx, nz } = s.site,
    sign = -nz < 0 ? -1 : 1;
  return [rim2[0] + nx * l - nz * f * sign, rim2[1] + nz * l + nx * f * sign];
}
function airPath(s) {
  const n = [-0.065, 0.028, 0.081][s.v],
    q = flightStation(s, -0.085 + n, 0.12),
    r = flightStation(s, 0.16 + n, 0.21);
  const split = [q[0], q[1] * pitch2 - 0.14],
    low = [r[0], r[1] * pitch2 - 0.06];
  return { q, r, split, low };
}
export const westFallingStarArt: WorldIllustration = story({
  prepareSite: skyLip,
  gear: starGear,
  stage(a, s) {
    const rider = a[0],
      { q, r } = airPath(s),
      engage = s.window(1.65, 2.78, 7.08, 8.72),
      dive = s.at(4.16, 5.98) * (1 - s.at(6.37, 7.6));
    const dest = mix2(q, r, dive);
    rider.x += (dest[0] - rider.x) * engage;
    rider.z += (dest[1] - rider.z) * engage;
    rider.h = rider.h * (1 - engage) + (0.157 - 0.101 * dive) * engage;
    if (engage > 0.1) {
      rider.sword = ['jade', 'starflash', 'cleaver'][s.v];
      rider.noGroundShadow = true;
    }
  },
  draw(g, s) {
    const { split, low } = airPath(s),
      h = s.hand(s.cast.rider),
      b = s.hand(s.cast.invoker),
      u = s.at(0.35, 3.32),
      start = off(split, -0.2 - s.v * 0.033, -0.27),
      star = arc(start, split, u, -0.018);
    held(g, s, 1, 'lantern', 0.026);
    if (s.p > 0.35 && s.p < 3.4) {
      const power = s.window(0.35, 0.77, 3.31, 3.41),
        trail = mix2(star, start, 0.15);
      g.save();
      g.globalAlpha *= power;
      bezier(g, trail, mix2(trail, star, 0.39), mix2(trail, star, 0.82), star, '#f2ce855a', 9e-3);
      ink2(g, [mix2(star, trail, 0.75), star], warm, 3e-3);
      aura(g, star, 0.029, '#e9aa65');
      relic(g, 'star', star, 0.027, u * 1.72);
      g.restore();
    }
    scatter(g, split, part(s.p, 3.22, 4.12), warm, 12, 0.091);
    if (s.p > 3.2) {
      const lantern = arc(split, b, s.at(3.22, 4.63), 0.06),
        fall = arc(split, low, s.at(3.22, 5.43), 0.052),
        catchAt = arc(fall, h, s.at(5.33, 6.08), 0.013);
      if (s.p < 4.88) {
        spark(g, lantern, warm, 6e-3);
        relic(g, 'star', lantern, 0.013);
      }
      aura(g, b, 0.028, '#e6b46a', s.at(4.36, 4.78) * 0.66);
      if (s.p < 6.12) spark(g, catchAt, warm, 5e-3);
      relic(g, 'star', catchAt, 0.017);
    }
  },
});
const { sky, gold: gold2, white, violet } = tints;
export const enlightenmentArchRescueArt: WorldIllustration = run({
  place: 'arch',
  props: [
    prop('loom', 0.022, 0, 0, [{ from: { hand: 'weaver' } }]),
    prop(
      'pairedSeal',
      0.017,
      2,
      [2, 0, 2],
      [
        {
          from: { hand: 'porter' },
          moves: [
            { end: 2, to: { hand: 'porter' }, start: 0 },
            { end: 3.55, to: 'low', arc: -0.018, start: 2 },
            { end: 5.42, to: { chest: 'rider' }, arc: 0.08, start: 3.55 },
            { end: 7.35, to: { hand: 'porter' }, arc: 0.04, start: 5.42 },
            { end: 10, to: { hand: 'porter' }, start: 7.35 },
          ],
        },
        {
          from: { hand: 'porter' },
          moves: [
            { end: 2, to: { hand: 'porter' }, start: 0 },
            { end: 3.83, to: 'low', start: 2 },
            { end: 5.92, to: 'lip', arc: 0.08, start: 3.83 },
            { end: 7.56, to: { hand: 'weaver' }, arc: 0.055, start: 5.92 },
            { end: 10, to: { hand: 'weaver' }, start: 7.56 },
          ],
        },
        {
          from: { hand: 'porter' },
          moves: [
            { end: 2.45, to: { hand: 'porter' }, start: 0 },
            { end: 3.7, to: 'low', start: 2.45 },
            { end: 5.48, to: { hand: 'rider' }, arc: 0.07, start: 3.7 },
            { end: 7.16, to: { hand: 'porter' }, arc: 0.015, start: 5.48 },
            { end: 10, to: { hand: 'porter' }, start: 7.16 },
          ],
        },
      ],
    ),
  ],
  stage(a, s) {
    const q = curveAt(s, [
      [0, landmark(s.site, 'source')],
      [2.05, landmark(s.site, 'source')],
      [3.54, off(landmark(s.site, 'mouth'), 0, 0.095), -0.028],
      [5.2, off(landmark(s.site, 'mouth'), 0, 0.077)],
      [6.78, mix2(landmark(s.site, 'source'), landmark(s.site, 'mouth'), 0.48), 0.027],
      [7.38, landmark(s.site, 'source')],
    ]);
    const caught = s.window(1.96, 2.69, 6.93, 7.7);
    moveTo(a, s, 2, q, caught, 0);
    if (caught > 0.06) a[2].noGroundShadow = true;
    moveTo(
      a,
      s,
      1,
      off(q, s.v === 1 ? 0.04 : -0.044, 4e-3),
      s.window(3.12, 4.04, 5.79, 6.75),
      0.095,
    );
  },
  fx(g, s) {
    knot(g, s, s.hand(s.cast.weaver), s.hand(s.cast.porter), 2.35, 7.07, gold2, 0.037);
    knot(g, s, s.hand(s.cast.rider), s.hand(s.cast.porter), 3.53, 6.41, sky, 0.01);
    shock(g, s, landmark(s.site, 'mouth'), 2.72, white, 0.039);
  },
});
export const enlightenmentDropBeforeTheFallArt: WorldIllustration = run({
  place: 'falls',
  props: [
    prop('bell', 0.02, 0, 0, [
      {
        from: { hand: 'sage' },
        moves: [
          { end: 1.1, to: { hand: 'sage' }, start: 0 },
          { end: 2.05, to: 'lip', arc: 0.017, start: 1.1 },
          { end: 6.6, to: 'lip', start: 2.05 },
          { end: 7.4, to: { hand: 'sage' }, arc: 0.025, start: 6.6 },
          { end: 10, to: { hand: 'sage' }, start: 7.4 },
        ],
      },
    ]),
    prop(
      'seaPearl',
      0.013,
      null,
      [0, 1, 0],
      [
        {
          from: 'low',
          moves: [
            { end: 2, to: 'low', start: 1 },
            { end: 3.24, to: 'o', arc: 0.025, start: 2 },
            { end: 4.12, to: 'low', start: 3.24 },
            { end: 5.44, to: 'air', arc: 0.087, start: 4.12 },
            { end: 6.49, to: 'lip', start: 5.44 },
            { end: 7.56, to: { hand: 'sage' }, arc: 0.018, start: 6.49 },
            { end: 10, to: { hand: 'sage' }, start: 7.56 },
          ],
        },
        {
          from: 'low',
          moves: [
            { end: 2, to: 'low', start: 1 },
            { end: 3.34, to: 'cloud', arc: 0.1, start: 2 },
            { end: 4.35, to: 'e', start: 3.34 },
            { end: 5.5, to: { hand: 'scout' }, arc: 0.075, start: 4.35 },
            { end: 6.5, to: { hand: 'scout' }, start: 5.5 },
            { end: 7.5, to: { hand: 'scout' }, start: 6.5 },
            { end: 10, to: { hand: 'scout' }, start: 7.5 },
          ],
        },
        {
          from: 'low',
          moves: [
            { end: 2, to: 'low', start: 1 },
            { end: 3.52, to: 'lip', arc: 0.066, start: 2 },
            { end: 4.37, to: 'west', arc: 0.06, start: 3.52 },
            { end: 5.46, to: { hand: 'scout' }, arc: 0.043, start: 4.37 },
            { end: 6.62, to: 'lip', arc: 0.055, start: 5.46 },
            { end: 7.47, to: { hand: 'sage' }, arc: 0.025, start: 6.62 },
            { end: 10, to: { hand: 'sage' }, start: 7.47 },
          ],
        },
      ],
      { show: 1.62 },
    ),
  ],
  fx(g, s, m) {
    for (const t of [1.72, 2.32, 2.89]) breath(g, s, m.E, m[1], t, t + 0.52, white, 0.035);
    knot(g, s, m[0], m[1], 3.24, 6.27, sky, -0.013);
    for (const t of [2.7, 4.1, 6.33])
      waterRing(g, t === 4.1 ? m.E : m.O, s.at(t, t + 0.66), 0.055, sky);
  },
});
export const enlightenmentSheathedArchDuelArt: WorldIllustration = run({
  place: 'arch',
  props: [
    prop(
      'sword',
      0.038,
      0,
      [1, 0, 1],
      [
        {
          from: { hand: 'hunter' },
          moves: [
            { end: 2.6, to: { hand: 'hunter' }, start: 0 },
            { end: 3.7, to: 'air', arc: 0.074, start: 2.6 },
            { end: 4.8, to: 'west', arc: 0.053, start: 3.7 },
            { end: 6.3, to: { hand: 'hunter' }, arc: 0.045, start: 4.8 },
            { end: 7.8, to: { hand: 'rider' }, arc: 0.029, start: 6.3 },
            { end: 10, to: { hand: 'rider' }, start: 7.8 },
          ],
        },
        {
          from: { hand: 'hunter' },
          moves: [
            { end: 3, to: { hand: 'hunter' }, start: 0 },
            { end: 4.2, to: 'east', arc: 0.06, start: 3 },
            { end: 5.65, to: 'cloud', arc: 0.034, start: 4.2 },
            { end: 6.76, to: { hand: 'hunter' }, arc: 0.063, start: 5.65 },
            { end: 10, to: { hand: 'hunter' }, start: 6.76 },
          ],
        },
        {
          from: { hand: 'hunter' },
          moves: [
            { end: 3.1, to: 'air', arc: 0.065, start: 0 },
            { end: 4.7, to: { chest: 'rider' }, arc: 0.044, start: 3.1 },
            { end: 5.58, to: 'east', arc: 0.072, start: 4.7 },
            { end: 6.9, to: { hand: 'rider' }, arc: 0.052, start: 5.58 },
            { end: 10, to: { hand: 'rider' }, start: 6.9 },
          ],
        },
      ],
      { angle: -0.57, spin: 1.81 },
    ),
    prop(
      'rings',
      0.021,
      1,
      [0, 1, 0],
      [
        {
          from: { hand: 'rider' },
          moves: [
            { end: 2.7, to: { hand: 'rider' }, start: 0 },
            { end: 3.75, to: 'e', arc: 0.078, start: 2.7 },
            { end: 5.38, to: 'air', arc: 0.04, start: 3.75 },
            { end: 7.45, to: { hand: 'hunter' }, arc: 0.036, start: 5.38 },
            { end: 10, to: { hand: 'hunter' }, start: 7.45 },
          ],
        },
        {
          from: { hand: 'rider' },
          moves: [
            { end: 3, to: { hand: 'rider' }, start: 0 },
            { end: 4.6, to: 'cloud', arc: 0.044, start: 3 },
            { end: 6, to: 'e', arc: 0.039, start: 4.6 },
            { end: 7.3, to: { hand: 'rider' }, arc: 0.057, start: 6 },
            { end: 10, to: { hand: 'rider' }, start: 7.3 },
          ],
        },
        {
          from: { hand: 'rider' },
          moves: [
            { end: 3.15, to: 'o', arc: 0.048, start: 0 },
            { end: 4.48, to: 'west', arc: 0.093, start: 3.15 },
            { end: 6.8, to: { hand: 'hunter' }, arc: 0.058, start: 4.48 },
            { end: 10, to: { hand: 'hunter' }, start: 6.8 },
          ],
        },
      ],
    ),
  ],
  fx(g, s, m) {
    for (const t of [3.25, 4.72, 6.35]) {
      breath(g, s, m[0], m[1], t, t + 0.28, sky, 0.016);
      shock(g, s, m[1], t + 0.24, gold2, 0.038);
    }
  },
});
export const enlightenmentWindLanternArt: WorldIllustration = run({
  place: 'rim',
  props: [
    prop('lantern', 0.025, 0, 0, [
      {
        from: { hand: 'weaver' },
        moves: [
          { end: 1.35, to: { hand: 'weaver' }, start: 0 },
          { end: 2.7, to: 'cloud', arc: 0.042, start: 1.35 },
          { end: 3.86, to: 'e', start: 2.7 },
          { end: 5.18, to: 'low', start: 3.86 },
          { end: 6.38, to: 'air', arc: 0.083, start: 5.18 },
          { end: 7.33, to: { hand: 'rider' }, arc: 0.037, start: 6.38 },
          { end: 8.5, to: { hand: 'weaver' }, arc: 0.038, start: 7.33 },
          { end: 10, to: { hand: 'weaver' }, start: 8.5 },
        ],
      },
      {
        from: { hand: 'weaver' },
        moves: [
          { end: 1.45, to: { hand: 'weaver' }, start: 0 },
          { end: 3, to: 'east', arc: 0.092, start: 1.45 },
          { end: 4.42, to: 'low', start: 3 },
          { end: 5.98, to: { hand: 'rider' }, arc: 0.087, start: 4.42 },
          { end: 7.07, to: 'cloud', arc: 0.067, start: 5.98 },
          { end: 8.23, to: { hand: 'weaver' }, arc: 0.064, start: 7.07 },
          { end: 10, to: { hand: 'weaver' }, start: 8.23 },
        ],
      },
      {
        from: { hand: 'weaver' },
        moves: [
          { end: 1.4, to: { hand: 'weaver' }, start: 0 },
          { end: 2.75, to: 'air', arc: 0.06, start: 1.4 },
          { end: 4.15, to: { hand: 'rider' }, arc: 0.053, start: 2.75 },
          { end: 5.63, to: 'low', start: 4.15 },
          { end: 6.86, to: 'cloud', arc: 0.066, start: 5.63 },
          { end: 8.48, to: { hand: 'weaver' }, arc: 0.046, start: 6.86 },
          { end: 10, to: { hand: 'weaver' }, start: 8.48 },
        ],
      },
    ]),
  ],
  stage(a, s) {
    const down = s.at(3.16, 4.65) * (1 - s.at(5.27, 6.65));
    const p = mix2(landmark(s.site, 'mouth'), off(landmark(s.site, 'mouth'), 0.09, 0.04), down);
    moveTo(a, s, 1, p, s.window(2, 3.04, 6.7, 7.65), 0.16 - 0.122 * down);
  },
  fx(g, s, m) {
    knot(g, s, s.hand(s.cast.weaver), m[0], 1.4, 8.35, gold2, 0.038);
    blinking(g, s, m[0], 1.65, 8.36, gold2, 0.024);
    for (const t of [2.45, 4.98, 6.02]) breath(g, s, m.E, m[0], t, t + 0.74, white, 0.029);
  },
});
export const enlightenmentImageInTheFallsArt: WorldIllustration = run({
  place: 'falls',
  props: [
    prop('tideMirror', 0.023, 0, 0, [
      {
        from: { hand: 'hunter' },
        moves: [
          { end: 1, to: { hand: 'hunter' }, start: 0 },
          { end: 2.05, to: 'lip', arc: 0.018, start: 1 },
          { end: 7.1, to: 'lip', start: 2.05 },
          { end: 8.1, to: { hand: 'hunter' }, arc: 0.019, start: 7.1 },
          { end: 10, to: { hand: 'hunter' }, start: 8.1 },
        ],
      },
    ]),
  ],
  stage(a, s) {
    a[2].look = 'hunter';
    apparition(a, s, 2, landmark(s.site, 'source'), 1.75, 2.53, 6.55, 7.52);
    a[2].alpha = (a[2].alpha ?? 1) * 0.77;
  },
  fx(g, s, m) {
    for (const t of [1.54, 2.28, 3.03]) breath(g, s, m.E, m[0], t, t + 0.47, sky, 0.023);
    knot(g, s, m[0], s.hand(s.cast.mirror), 2.87, 6.67, sky, 0.017);
    shock(g, s, m[0], 7.06, white, 0.064);
  },
});
export const enlightenmentSwordBelowTheSpanArt: WorldIllustration = run({
  place: 'arch',
  props: [
    prop('bell', 0.024, 0, 0, [{ from: { hand: 'scribe' } }]),
    prop(
      'sword',
      0.041,
      null,
      [1, 0, 1],
      [
        {
          from: 'low',
          moves: [
            { end: 2.7, to: 'low', start: 0 },
            { end: 3.8, to: 'e', arc: 0.063, start: 2.7 },
            { end: 4.7, to: 'low', start: 3.8 },
            { end: 5.88, to: 'cloud', arc: 0.096, start: 4.7 },
            { end: 6.65, to: { hand: 'rider' }, arc: 0.048, start: 5.88 },
            { end: 10, to: { hand: 'rider' }, start: 6.65 },
          ],
        },
        {
          from: 'low',
          moves: [
            { end: 2.8, to: 'low', start: 0 },
            { end: 3.85, to: 'cloud', arc: 0.081, start: 2.8 },
            { end: 4.95, to: { chest: 'rider' }, arc: 0.032, start: 3.85 },
            { end: 5.85, to: 'e', arc: 0.028, start: 4.95 },
            { end: 6.94, to: { hand: 'scribe' }, arc: 0.081, start: 5.85 },
            { end: 10, to: { hand: 'scribe' }, start: 6.94 },
          ],
        },
        {
          from: 'low',
          moves: [
            { end: 2.8, to: 'low', start: 0 },
            { end: 4.05, to: 'west', arc: 0.098, start: 2.8 },
            { end: 5.14, to: 'east', arc: 0.049, start: 4.05 },
            { end: 6.5, to: { hand: 'rider' }, arc: 0.078, start: 5.14 },
            { end: 10, to: { hand: 'rider' }, start: 6.5 },
          ],
        },
      ],
      { show: 2.68, angle: -0.82, spin: 2.7 },
    ),
  ],
  fx(g, s, m) {
    for (const t of [1.79, 2.65, 4.78, 6.16]) {
      waterRing(g, s.hand(s.cast.scribe), s.at(t, t + 0.6), 0.073, gold2);
      breath(g, s, s.hand(s.cast.scribe), m.E, t + 0.12, t + 0.66, gold2, -0.031);
    }
    blinking(g, s, m[1], 3.03, 6.87, sky, 0.023);
  },
});
export const enlightenmentLotusBeneathTheIslandArt: WorldIllustration = run({
  place: 'rim',
  props: [
    prop('rings', 0.023, 1, 1, [{ from: { hand: 'invoker' } }]),
    prop(
      'bud',
      0.025,
      null,
      [1, 0, 1],
      [
        {
          from: 'low',
          moves: [
            { end: 2.8, to: 'low', start: 0 },
            { end: 3.56, to: 'e', arc: 0.069, start: 2.8 },
            { end: 4.72, to: 'low', start: 3.56 },
            { end: 5.77, to: { hand: 'rider' }, arc: 0.062, start: 4.72 },
            { end: 7.28, to: { hand: 'invoker' }, arc: 0.034, start: 5.77 },
            { end: 10, to: { hand: 'invoker' }, start: 7.28 },
          ],
        },
        {
          from: 'low',
          moves: [
            { end: 2.8, to: 'low', start: 0 },
            { end: 4.12, to: 'east', arc: 0.047, start: 2.8 },
            { end: 5.12, to: 'e', arc: 0.025, start: 4.12 },
            { end: 6.37, to: { hand: 'rider' }, arc: 0.071, start: 5.12 },
            { end: 10, to: { hand: 'rider' }, start: 6.37 },
          ],
        },
        {
          from: 'low',
          moves: [
            { end: 2.8, to: 'low', start: 0 },
            { end: 3.88, to: 'air', arc: 0.068, start: 2.8 },
            { end: 5.24, to: 'low', start: 3.88 },
            { end: 6.47, to: { hand: 'rider' }, arc: 0.088, start: 5.24 },
            { end: 7.28, to: { hand: 'invoker' }, arc: 0.031, start: 6.47 },
            { end: 10, to: { hand: 'invoker' }, start: 7.28 },
          ],
        },
      ],
      { show: 1.7 },
    ),
  ],
  stage(a, s) {
    const d = s.at(2.4, 3.97) * (1 - s.at(4.65, 6.03));
    moveTo(
      a,
      s,
      0,
      off(landmark(s.site, 'mouth'), 0, 0.042),
      s.window(1.96, 3, 6.13, 7.1),
      0.13 - 0.105 * d,
    );
  },
  fx(g, s, m) {
    knot(g, s, s.hand(s.cast.invoker), s.hand(s.cast.rider), 2.26, 6.91, violet, 0.032);
    for (const t of [2.35, 3.18, 4.07]) breath(g, s, m.E, m[1], t, t + 0.52, sky, 0.033);
    const a = s.window(3.55, 4.12, 6.4, 7.16);
    if (a > 0.01) {
      for (let j = 0; j < 5; j++) {
        const phi = j * 1.256 + 0.2;
        relic(
          g,
          'bud',
          off(m[1], Math.cos(phi) * 9e-3 * a, Math.sin(phi) * 5e-3 * a),
          0.015 * a,
          phi - 0.64,
        );
      }
    }
  },
});
export const enlightenmentFootstepsInAirArt: WorldIllustration = run({
  place: 'rim',
  props: [prop('tablet', 0.021, 0, 0, [{ from: { hand: 'elder' } }])],
  stage(a, s) {
    const o = landmark(s.site, 'source'),
      e2 = landmark(s.site, 'mouth');
    const pick2 = s.v === 1 ? 0.26 : 0.5;
    const q0 = curveAt(s, [
      [0, o],
      [2.2, o],
      [3.2, mix2(o, e2, 0.29)],
      [4.14, mix2(o, e2, 0.61)],
      [5.05, e2],
      [6.4, mix2(o, e2, pick2)],
      [7.45, o],
    ]);
    const q1 = curveAt(s, [
      [0, o],
      [2.98, o],
      [4, mix2(o, e2, 0.32)],
      [5.05, mix2(o, e2, 0.6)],
      [5.81, off(e2, 0.04, 0.035)],
      [6.7, mix2(o, e2, 0.44)],
      [7.75, o],
    ]);
    moveTo(a, s, 0, q0, s.window(2.03, 2.76, 6.9, 7.7), 0.073);
    moveTo(a, s, 1, q1, s.window(2.9, 3.56, 7.1, 7.9), 0.056);
  },
  fx(g, s, m) {
    for (const [i, t] of [2.39, 3.38, 4.36].entries()) {
      const q = off(mix2(m.O, m.E, 0.27 + i * 0.31), 0, -0.029 - i * 0.018);
      blinking(g, s, q, t, 6.81 - i * 0.26, sky, 0.02);
      waterRing(g, q, s.at(t, t + 0.75), 0.025, sky);
    }
    knot(g, s, s.hand(s.cast.elder), s.hand(s.cast.scout), 5.37, 6.88, white, 0.012);
  },
});
const pearlGear = (g, s) => {
  held(g, s, 0, 'rings', 0.025);
  if (s.returning) held(g, s, 1, 'seaPearl', 0.018);
};
export const enlightenmentCarpAtTheFallArt: WorldIllustration = film({
  place: 'falls',
  gear: pearlGear,
  stage(a, s) {
    const low = end(s),
      lip = src(s),
      summit = off(lip, 0.04, -0.14);
    const p = curveAt(s, [
      [0, low],
      [1.6, low],
      [2.9, summit, 0.08],
      [3.77, lip],
      [4.53, off(low, 0.055, -0.02), 0.04],
      [5.73, s.v === 2 ? off(lip, -0.06, -0.09) : summit, 0.084],
      [6.83, low, 0.035],
      [10, low],
    ]);
    a[2].alpha = s.window(1.62, 2.3, 6.4, 7.04);
    a[2].sword = void 0;
    moveTo(a, s, 2, p, 1, 0);
    a[2].size = 1.22;
    a[2].noGroundShadow = true;
    const dive = s.window(2.46, 3.25, 5.35, 6.55);
    moveTo(a, s, 1, off(lip, s.v === 1 ? -0.055 : 0.07, 0.035), dive, 0.092);
  },
  draw(g, s) {
    held(g, s, 0, 'rings', 0.025);
    const h = s.hand(s.cast.invoker),
      r = s.hand(s.cast.rider),
      lip = src(s),
      low = end(s);
    const fish = base(s, 2),
      release = [4.4, 5.05, 5.7][s.v],
      to = off(lip, s.v === 2 ? -0.055 : 0.063, -0.07);
    for (const t of [1.2, 2, 3]) breath(g, s, h, low, t, t + 0.87, sky4, -0.026);
    for (const t of [2.01, 3.7, 5.2, 6.8]) {
      const u = s.at(t, t + 0.7);
      waterRing(g, t === 3.7 ? lip : low, u, 0.067, sky4);
    }
    knot(g, s, h, fish, 2.39, 6.36, white4, 0.014);
    if (s.p > release) {
      const p = curveAt(s, [
        [release, fish],
        [release + 0.61, to, 0.095],
        [release + 1.3, r, 0.044],
        [10, r],
      ]);
      relic(g, 'seaPearl', p, 0.018 * s.at(release, release + 0.18));
      aura(g, p, 0.02, sky4, 0.58);
    }
  },
});
