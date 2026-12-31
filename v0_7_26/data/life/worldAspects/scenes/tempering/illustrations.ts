import type {
  WorldIllustration,
  WorldComposition,
} from '../../../../../types/worldSceneIllustration';
import {
  apparition,
  arc,
  aura,
  bezier,
  blinking,
  breath,
  curveAt,
  ember4,
  end,
  film,
  gold5,
  held,
  ice2,
  ink2,
  interval,
  knot,
  landmark,
  lavender,
  mix2,
  off,
  part,
  prop,
  relic,
  rose,
  run,
  scatter,
  shock,
  sky4,
  spark,
  src,
  story,
  tints,
  warm,
  waterRing,
} from '../shared/drawing';

const bladeGear = (g, s) => {
  held(g, s, 0, 'star', 0.016);
  if (s.returning) held(g, s, 1, 'sword', 0.034, -0.76);
};
function handSword(g: WorldComposition, pos, angle = -0.76, k = 1) {
  relic(g, 'sword', pos, 0.034 * k, angle);
}
export const westMasterlessBladeArt: WorldIllustration = story({
  gear: bladeGear,
  draw(g, s) {
    const base2 = s.point('C'),
      m = s.hand(s.cast.forgemaster),
      d = s.hand(s.cast.scout),
      hearth = off(base2, 0, -6e-3);
    const seed = arc(m, hearth, s.at(0.76, 1.81), 0.02),
      returnSeed = arc(seed, m, s.at(7.1, 8.72), 0.025);
    relic(g, 'star', returnSeed, 0.016);
    const glow2 = s.window(1.26, 2.6, 7.25, 8.26);
    aura(g, hearth, 0.041, '#ec9363', glow2);
    waterRing(g, base2, part(s.p, 2.08, 2.84), 0.043, rose);
    const high = off(base2, 0.016 * s.v - 0.016, -0.081),
      bladeTip = off(m, 8e-3, -0.02),
      guardTip = off(d, -8e-3, -0.015);
    let p = arc(hearth, high, s.at(2.05, 2.92), 0.025);
    p = arc(p, bladeTip, s.at(2.92, 3.43), 0.025);
    p = arc(p, off(high, -0.074, -0.045), s.at(3.44, 3.85), 0.031);
    p = arc(p, guardTip, s.at(3.86, 4.58), s.v === 2 ? 0.057 : 0.018);
    p = arc(p, off(high, 0.056, -0.015), s.at(4.58, 4.96), 0.016);
    p = arc(p, bladeTip, s.at(4.96, 5.49), 0.026);
    p = arc(p, off(high, 0, -0.012), s.at(5.49, 6.63), 0.041);
    p = arc(p, d, s.at(6.7, 8.2), 0.015);
    if (s.p > 2.05) {
      const power = s.at(2.05, 2.59),
        angle = -0.76 + Math.sin(Math.PI * s.at(2.55, 6.56) * 3) * 1.42;
      aura(g, p, 0.024, '#edbf71', glow2 * 0.75);
      handSword(g, p, angle, power);
    }
    for (const t of [3.42, 4.56, 5.48])
      scatter(g, t === 4.56 ? guardTip : bladeTip, part(s.p, t, t + 0.45), warm, 7, 0.041);
  },
});
const thunderGear = (g, s) => {
  held(g, s, 0, 'bell', 0.027);
  held(g, s, 1, 'sword', 0.031, -0.68);
};
function bolt2(g: WorldComposition, origin, end2, power, variant) {
  if (power <= 0) return;
  const line2 = [origin];
  for (let i = 1; i <= 7; i++) {
    const u = i / 8;
    line2.push(
      off(
        mix2(origin, end2, u),
        Math.sin(i * 2.45 + variant * 0.9) * 0.017 * (0.4 + Math.sin(Math.PI * u)),
        5e-4,
      ),
    );
  }
  line2.push(end2);
  g.save();
  g.globalAlpha *= power;
  ink2(g, line2, '#abbdde99', 0.01);
  ink2(g, line2, '#f6eac9', 27e-4);
  const twig = line2[4];
  ink2(
    g,
    [twig, off(twig, 0.012, -0.014), off(twig, 0.018, -0.018), off(twig, 0.023, -0.045)],
    '#c4d5ee',
    16e-4,
  );
  g.restore();
}
export const westHollowThunderArt: WorldIllustration = story({
  gear: thunderGear,
  draw(g, s) {
    const c = s.point('C'),
      h = s.hand(s.cast.forgemaster),
      rod = s.hand(s.cast.rider),
      nearby = off(c, -0.063, 0.01),
      mouth = off(c, 0, -0.012),
      over = off(c, -0.058 + 0.045 * s.v, -0.23),
      placed = arc(h, mouth, s.at(0.63, 1.65), 0.014),
      roll = arc(placed, off(mouth, 0.019, 8e-3), s.at(3.11, 3.7), 0.019);
    const returned = arc(roll, h, s.at(7.8, 8.83), 0.016);
    relic(g, 'bell', returned, 0.027, -0.7 * s.window(3.12, 3.65, 7.85, 8.68));
    held(g, s, 1, 'sword', 0.031, -0.68);
    const charge = s.window(1.65, 2.65, 7, 7.73);
    if (charge > 0) {
      const cloud = off(over, 0, 0.012);
      for (let i = 0; i < 5; i++) {
        const a = i * 1.45 + s.t * 0.42,
          q = off(cloud, Math.cos(a) * 0.026, Math.sin(a) * 9e-3);
        aura(g, q, 0.02, lavender, 0.47 * charge);
      }
    }
    for (const [t, target] of [
      [2.86, nearby],
      [5.22, rod],
      [6.85, returned],
    ] satisfies [number, number[]][]) {
      const flash = interval(s.p, t - 0.08, t, t + 0.06, t + 0.29);
      bolt2(g, over, target, flash, s.v + t);
      scatter(g, target, part(s.p, t, t + 0.61), ice2, 8, 0.049);
    }
    if (s.p > 5.2 && s.p < 6.95) {
      const u = s.at(5.23, 6.92),
        q = arc(rod, roll, u, 0.069);
      const head = off(q, 6e-3 * Math.cos(u * 13), 4e-3 * Math.sin(u * 13));
      spark(g, head, ice2, 6e-3);
      bezier(
        g,
        off(head, -0.015, -4e-3),
        off(head, -0.011, -8e-3),
        off(head, -5e-3, 3e-3),
        head,
        '#d9e4f0',
        18e-4,
      );
    }
    waterRing(g, returned, part(s.p, 7.01, 8.12), 0.088, warm);
    waterRing(g, returned, part(s.p, 7.32, 8.4), 0.061, ice2);
    aura(g, returned, 0.018, warm, s.window(6.8, 7.12, 9.62, 10) * 0.6);
  },
});
const { ember: ember3, gold: gold3, red: red2, sky: sky2, white: white2 } = tints;
export const temperingBeastInTheOxideArt: WorldIllustration = run({
  place: 'iron',
  props: [
    prop('needle', 0.02, 0, 0, [{ from: { hand: 'forgemaster' } }]),
    prop('seal', 0.02, 1, 1, [
      {
        from: { hand: 'hunter' },
        moves: [
          { end: 2, to: { hand: 'hunter' }, start: 0 },
          { end: 3.36, to: 'e', arc: 0.044, start: 2 },
          { end: 6.62, to: 'e', start: 3.36 },
          { end: 7.4, to: 'lip', arc: 0.04, start: 6.62 },
          { end: 8.39, to: { hand: 'hunter' }, arc: 0.028, start: 7.4 },
          { end: 10, to: { hand: 'hunter' }, start: 8.39 },
        ],
      },
      {
        from: { hand: 'hunter' },
        moves: [
          { end: 2.3, to: { hand: 'hunter' }, start: 0 },
          { end: 3.62, to: 'lip', arc: 0.04, start: 2.3 },
          { end: 5.82, to: 'lip', start: 3.62 },
          { end: 6.94, to: 'e', arc: 0.03, start: 5.82 },
          { end: 8.54, to: { hand: 'hunter' }, arc: 0.04, start: 6.94 },
          { end: 10, to: { hand: 'hunter' }, start: 8.54 },
        ],
      },
      {
        from: { hand: 'hunter' },
        moves: [
          { end: 2, to: { hand: 'hunter' }, start: 0 },
          { end: 3.7, to: 'e', arc: 0.04, start: 2 },
          { end: 5.61, to: 'o', arc: 0.046, start: 3.7 },
          { end: 6.61, to: { chest: 'beast' }, arc: 0.043, start: 5.61 },
          { end: 7.57, to: { hand: 'hunter' }, arc: 0.035, start: 6.61 },
          { end: 10, to: { hand: 'hunter' }, start: 7.57 },
        ],
      },
    ]),
  ],
  stage(a, s) {
    apparition(a, s, 2, landmark(s.site, 'source'), 2, 2.77, 6.52, 7.45);
    a[2].size = 0.89 + 0.23 * s.window(2, 3, 6.2, 7.2);
  },
  fx(g, s, m) {
    for (const t of [1.68, 2.2, 2.77]) {
      shock(g, s, m.O, t, ember3, 0.042);
      breath(g, s, m.O, s.hand(s.cast.beast), t + 0.1, t + 0.65, red2, 0.025);
    }
    knot(g, s, m[1], s.hand(s.cast.beast), 4.86, 7.22, gold3, 0.015);
    blinking(g, s, m[1], 6.65, 8.51, ember3, 0.022);
  },
});
export const temperingMagneticFoldArt: WorldIllustration = run({
  place: 'iron',
  props: [
    prop(
      'sword',
      0.04,
      0,
      [0, 1, 0],
      [
        {
          from: { hand: 'hunter' },
          moves: [
            { end: 2.55, to: { hand: 'hunter' }, start: 0 },
            { end: 3.26, to: 'e', arc: 0.045, start: 2.55 },
            { end: 5.4, to: 'e', start: 3.26 },
            { end: 6.1, to: 'cloud', arc: 0.071, start: 5.4 },
            { end: 7.43, to: { hand: 'hunter' }, arc: 0.045, start: 6.1 },
            { end: 10, to: { hand: 'hunter' }, start: 7.43 },
          ],
        },
        {
          from: { hand: 'hunter' },
          moves: [
            { end: 2.65, to: { hand: 'hunter' }, start: 0 },
            { end: 3.45, to: 'e', arc: 0.035, start: 2.65 },
            { end: 5.18, to: 'e', start: 3.45 },
            { end: 6.31, to: { chest: 'rider' }, arc: 0.046, start: 5.18 },
            { end: 7.14, to: { hand: 'rider' }, arc: 0.033, start: 6.31 },
            { end: 10, to: { hand: 'rider' }, start: 7.14 },
          ],
        },
        {
          from: { hand: 'hunter' },
          moves: [
            { end: 2.45, to: { hand: 'hunter' }, start: 0 },
            { end: 3.38, to: 'lip', arc: 0.066, start: 2.45 },
            { end: 4.91, to: 'e', arc: 0.03, start: 3.38 },
            { end: 6.59, to: { hand: 'hunter' }, arc: 0.06, start: 4.91 },
            { end: 10, to: { hand: 'hunter' }, start: 6.59 },
          ],
        },
      ],
      { angle: -0.65, spin: 2.1 },
    ),
    prop(
      'needle',
      0.031,
      1,
      [1, 0, 1],
      [
        {
          from: { hand: 'rider' },
          moves: [
            { end: 3.04, to: { hand: 'rider' }, start: 0 },
            { end: 3.88, to: 'o', arc: 0.053, start: 3.04 },
            { end: 5.5, to: 'o', start: 3.88 },
            { end: 6.65, to: 'air', arc: 0.077, start: 5.5 },
            { end: 7.76, to: { hand: 'rider' }, arc: 0.061, start: 6.65 },
            { end: 10, to: { hand: 'rider' }, start: 7.76 },
          ],
        },
        {
          from: { hand: 'rider' },
          moves: [
            { end: 2.5, to: { hand: 'rider' }, start: 0 },
            { end: 3.27, to: 'o', arc: 0.044, start: 2.5 },
            { end: 4.86, to: 'o', start: 3.27 },
            { end: 6.13, to: 'west', arc: 0.066, start: 4.86 },
            { end: 7.11, to: { hand: 'hunter' }, arc: 0.047, start: 6.13 },
            { end: 10, to: { hand: 'hunter' }, start: 7.11 },
          ],
        },
        {
          from: { hand: 'rider' },
          moves: [
            { end: 3.07, to: { hand: 'rider' }, start: 0 },
            { end: 4.02, to: 'e', arc: 0.034, start: 3.07 },
            { end: 5.45, to: 'o', arc: 0.04, start: 4.02 },
            { end: 6.7, to: { hand: 'rider' }, arc: 0.079, start: 5.45 },
            { end: 10, to: { hand: 'rider' }, start: 6.7 },
          ],
        },
      ],
      { angle: -0.38, spin: -1.8 },
    ),
  ],
  fx(g, s, m) {
    for (const t of [2.38, 2.87, 3.36, 5.3, 6.06]) {
      breath(g, s, m.O, m[0], t, t + 0.44, ember3, 0.018);
      breath(g, s, m.E, m[1], t + 0.09, t + 0.63, white2, 0.012);
    }
    for (let i = 0; i < 7; i++) {
      const u = s.window(2.25 + i * 0.09, 2.85 + i * 0.09, 6.22, 6.72);
      if (!u) continue;
      const q = off(m.O, (i - 3) * 0.011, 0.011 * Math.sin(i * 2));
      const f = mix2(q, m[0], u * 0.37);
      ink2(g, [f, off(f, 5e-3 * u, -3e-3 * u)], '#71645d', 13e-4);
    }
    shock(g, s, m.O, 6.12, ember3, 0.053);
  },
});
export const temperingCauldronRunawayArt: WorldIllustration = run({
  place: 'forge',
  props: [
    prop(
      'tripod',
      0.034,
      0,
      [0, 1, 0],
      [
        {
          from: { hand: 'forgemaster' },
          moves: [
            { end: 1, to: { hand: 'forgemaster' }, start: 0 },
            { end: 2, to: 'lip', arc: 0.019, start: 1 },
            { end: 3, to: 'lip', start: 2 },
            { end: 3.85, to: 'e', arc: 0.047, start: 3 },
            { end: 4.55, to: 'east', arc: 0.037, start: 3.85 },
            { end: 5.33, to: 'west', arc: 0.051, start: 4.55 },
            { end: 6.03, to: 'o', arc: 0.05, start: 5.33 },
            { end: 7.17, to: { hand: 'forgemaster' }, arc: 0.031, start: 6.03 },
            { end: 10, to: { hand: 'forgemaster' }, start: 7.17 },
          ],
        },
        {
          from: { hand: 'forgemaster' },
          moves: [
            { end: 1, to: { hand: 'forgemaster' }, start: 0 },
            { end: 2, to: 'lip', arc: 0.019, start: 1 },
            { end: 3.45, to: 'e', arc: 0.024, start: 2 },
            { end: 4.34, to: 'west', arc: 0.06, start: 3.45 },
            { end: 5.1, to: 'e', arc: 0.047, start: 4.34 },
            { end: 6.27, to: 'east', arc: 0.047, start: 5.1 },
            { end: 7.32, to: { hand: 'scout' }, arc: 0.052, start: 6.27 },
            { end: 10, to: { hand: 'scout' }, start: 7.32 },
          ],
        },
        {
          from: { hand: 'forgemaster' },
          moves: [
            { end: 1.1, to: { hand: 'forgemaster' }, start: 0 },
            { end: 2.12, to: 'o', arc: 0.022, start: 1.1 },
            { end: 3.34, to: 'o', start: 2.12 },
            { end: 4.02, to: 'east', arc: 0.053, start: 3.34 },
            { end: 4.86, to: 'e', arc: 0.031, start: 4.02 },
            { end: 5.78, to: 'west', arc: 0.059, start: 4.86 },
            { end: 6.73, to: 'o', arc: 0.053, start: 5.78 },
            { end: 7.61, to: { hand: 'forgemaster' }, arc: 0.03, start: 6.73 },
            { end: 10, to: { hand: 'forgemaster' }, start: 7.61 },
          ],
        },
      ],
      { spin: 0.65 },
    ),
    prop(
      'seaPearl',
      0.013,
      1,
      [1, 1, 0],
      [
        {
          from: { hand: 'scout' },
          moves: [
            { end: 4.5, to: { hand: 'scout' }, start: 0 },
            { end: 5.43, to: 'air', arc: 0.045, start: 4.5 },
            { end: 6.22, to: 'o', arc: 0.034, start: 5.43 },
            { end: 7.1, to: { hand: 'scout' }, arc: 0.032, start: 6.22 },
            { end: 10, to: { hand: 'scout' }, start: 7.1 },
          ],
        },
        {
          from: { hand: 'scout' },
          moves: [
            { end: 4.2, to: { hand: 'scout' }, start: 0 },
            { end: 5.32, to: 'east', arc: 0.04, start: 4.2 },
            { end: 6.12, to: { chest: 'scout' }, arc: 0.034, start: 5.32 },
            { end: 7.05, to: { hand: 'scout' }, arc: 0.03, start: 6.12 },
            { end: 10, to: { hand: 'scout' }, start: 7.05 },
          ],
        },
        {
          from: { hand: 'scout' },
          moves: [
            { end: 4.5, to: { hand: 'scout' }, start: 0 },
            { end: 5.82, to: 'west', arc: 0.067, start: 4.5 },
            { end: 6.63, to: 'o', arc: 0.037, start: 5.82 },
            { end: 7.52, to: { hand: 'forgemaster' }, arc: 0.034, start: 6.63 },
            { end: 10, to: { hand: 'forgemaster' }, start: 7.52 },
          ],
        },
      ],
    ),
  ],
  fx(g, s, m) {
    blinking(g, s, m[0], 1.78, 6.62, ember3, 0.042);
    for (const t of [3.64, 4.43, 5.25, 6.11]) shock(g, s, m[0], t, ember3, 0.035);
    for (const t of [5.4, 5.84, 6.28]) breath(g, s, m[1], m[0], t, t + 0.43, sky2, 0.031);
  },
});
export const temperingEchoInTheFoldArt: WorldIllustration = run({
  place: 'iron',
  props: [
    prop('sword', 0.035, 0, 0, [{ from: { hand: 'rider' } }]),
    prop('bell', 0.022, 1, 1, [
      {
        from: { hand: 'sage' },
        moves: [
          { end: 1.06, to: { hand: 'sage' }, start: 0 },
          { end: 2.08, to: 'e', arc: 0.019, start: 1.06 },
          { end: 7.5, to: 'e', start: 2.08 },
          { end: 8.35, to: { hand: 'sage' }, arc: 0.025, start: 7.5 },
          { end: 10, to: { hand: 'sage' }, start: 8.35 },
        ],
      },
    ]),
  ],
  fx(g, s, m) {
    const q = m.O,
      r = m.E,
      h = s.hand(s.cast.rider),
      sage = s.hand(s.cast.sage);
    const src2 = [h, sage, h],
      stamps = [2.12, 4.17, 6.06];
    stamps.forEach((t, i) => {
      const target = i === 1 && s.v === 1 ? sage : i === 2 ? m[1] : h;
      breath(g, s, src2[i], q, t, t + 0.31, gold3, 9e-3);
      shock(g, s, q, t + 0.31, ember3, 0.061);
      breath(g, s, q, r, t + 0.3, t + 0.66, ember3, 0.025);
      breath(g, s, r, target, t + 0.65, t + 1.05, white2, 0.023);
      shock(g, s, target, t + 1.02, gold3, i === 2 ? 0.087 : 0.039);
    });
  },
});
export const temperingThreePressurePinsArt: WorldIllustration = run({
  place: 'forge',
  props: [
    prop(
      'needle',
      0.02,
      0,
      0,
      [
        {
          from: { hand: 'invoker' },
          moves: [
            { end: 1.2, to: { hand: 'invoker' }, start: 0 },
            { end: 2.12, to: 'o', arc: 0.022, start: 1.2 },
            { end: 7.4, to: 'o', start: 2.12 },
            { end: 8.4, to: { hand: 'invoker' }, arc: 0.019, start: 7.4 },
            { end: 10, to: { hand: 'invoker' }, start: 8.4 },
          ],
        },
      ],
      {
        angle: -0.64,
      },
    ),
    prop(
      'needle',
      0.017,
      1,
      1,
      [
        {
          from: { hand: 'forgemaster' },
          moves: [
            { end: 2, to: { hand: 'forgemaster' }, start: 0 },
            { end: 3, to: 'mid', arc: 0.026, start: 2 },
            { end: 7.63, to: 'mid', start: 3 },
            { end: 8.5, to: { hand: 'forgemaster' }, arc: 0.027, start: 7.63 },
            { end: 10, to: { hand: 'forgemaster' }, start: 8.5 },
          ],
        },
      ],
      {
        angle: 0.22,
      },
    ),
    prop(
      'needle',
      0.018,
      1,
      [1, 0, 1],
      [
        {
          from: { hand: 'forgemaster' },
          moves: [
            { end: 3.5, to: { hand: 'forgemaster' }, start: 0 },
            { end: 4.51, to: 'e', arc: 0.035, start: 3.5 },
            { end: 5.37, to: 'air', arc: 0.063, start: 4.51 },
            { end: 6.33, to: 'e', arc: 0.031, start: 5.37 },
            { end: 8.43, to: { hand: 'forgemaster' }, arc: 0.02, start: 6.33 },
            { end: 10, to: { hand: 'forgemaster' }, start: 8.43 },
          ],
        },
        {
          from: { hand: 'forgemaster' },
          moves: [
            { end: 3, to: { hand: 'forgemaster' }, start: 0 },
            { end: 4.13, to: 'e', arc: 0.036, start: 3 },
            { end: 5.23, to: 'west', arc: 0.055, start: 4.13 },
            { end: 6.12, to: 'o', arc: 0.052, start: 5.23 },
            { end: 8.25, to: { hand: 'invoker' }, arc: 0.038, start: 6.12 },
            { end: 10, to: { hand: 'invoker' }, start: 8.25 },
          ],
        },
        {
          from: { hand: 'forgemaster' },
          moves: [
            { end: 3.38, to: { hand: 'forgemaster' }, start: 0 },
            { end: 4.35, to: 'mid', arc: 0.035, start: 3.38 },
            { end: 5.21, to: 'east', arc: 0.047, start: 4.35 },
            { end: 6.32, to: 'e', arc: 0.048, start: 5.21 },
            { end: 8.4, to: { hand: 'forgemaster' }, arc: 0.024, start: 6.32 },
            { end: 10, to: { hand: 'forgemaster' }, start: 8.4 },
          ],
        },
      ],
      { angle: -1.05 },
    ),
  ],
  fx(g, s, m) {
    for (const [i, t] of [2.23, 3.17, 4.17, 5.14, 6.22].entries()) {
      const a = m[i % 3],
        b = m[(i + 1) % 3];
      breath(g, s, a, b, t, t + 0.57, ember3, 0.01);
      shock(g, s, b, t + 0.52, i === 4 ? white2 : ember3, 0.036 + i * 6e-3);
    }
    blinking(g, s, m[2], 3.6, 6.49, red2, 0.027);
  },
});
export const temperingDividedFurnaceHeartArt: WorldIllustration = run({
  place: 'forge',
  props: [
    prop('glass', 0.023, 1, 1, [
      {
        from: { hand: 'forgemaster' },
        moves: [
          { end: 1, to: { hand: 'forgemaster' }, start: 0 },
          { end: 2.17, to: 'lip', arc: 0.024, start: 1 },
          { end: 7.41, to: 'lip', start: 2.17 },
          { end: 8.39, to: { hand: 'forgemaster' }, arc: 0.027, start: 7.41 },
          { end: 10, to: { hand: 'forgemaster' }, start: 8.39 },
        ],
      },
    ]),
    prop(
      'star',
      0.016,
      null,
      [1, 0, 1],
      [
        {
          from: 'o',
          moves: [
            { end: 2.75, to: 'o', start: 0 },
            { end: 3.64, to: 'west', arc: 0.063, start: 2.75 },
            { end: 4.6, to: { hand: 'invoker' }, arc: 0.047, start: 3.64 },
            { end: 5.51, to: 'air', arc: 0.046, start: 4.6 },
            { end: 6.61, to: 'lip', arc: 0.038, start: 5.51 },
            { end: 7.41, to: { hand: 'forgemaster' }, arc: 0.033, start: 6.61 },
            { end: 10, to: { hand: 'forgemaster' }, start: 7.41 },
          ],
        },
        {
          from: 'o',
          moves: [
            { end: 2.75, to: 'o', start: 0 },
            { end: 3.78, to: 'east', arc: 0.062, start: 2.75 },
            { end: 4.65, to: { hand: 'forgemaster' }, arc: 0.044, start: 3.78 },
            { end: 5.65, to: 'cloud', arc: 0.04, start: 4.65 },
            { end: 6.61, to: 'lip', arc: 0.042, start: 5.65 },
            { end: 7.72, to: { hand: 'invoker' }, arc: 0.047, start: 6.61 },
            { end: 10, to: { hand: 'invoker' }, start: 7.72 },
          ],
        },
        {
          from: 'o',
          moves: [
            { end: 2.75, to: 'o', start: 0 },
            { end: 3.67, to: 'air', arc: 0.051, start: 2.75 },
            { end: 4.54, to: 'west', arc: 0.042, start: 3.67 },
            { end: 5.33, to: { hand: 'invoker' }, arc: 0.055, start: 4.54 },
            { end: 6.61, to: 'lip', arc: 0.053, start: 5.33 },
            { end: 7.72, to: { hand: 'forgemaster' }, arc: 0.032, start: 6.61 },
            { end: 10, to: { hand: 'forgemaster' }, start: 7.72 },
          ],
        },
      ],
      { show: 2.53 },
    ),
    prop(
      'star',
      0.014,
      null,
      null,
      [
        {
          from: 'o',
          moves: [
            { end: 2.75, to: 'o', start: 0 },
            { end: 3.64, to: 'east', arc: 0.06, start: 2.75 },
            { end: 4.7, to: { hand: 'forgemaster' }, arc: 0.048, start: 3.64 },
            { end: 5.53, to: 'e', arc: 0.037, start: 4.7 },
            { end: 6.61, to: 'lip', arc: 0.053, start: 5.53 },
            { end: 10, to: 'lip', start: 6.61 },
          ],
        },
        {
          from: 'o',
          moves: [
            { end: 2.75, to: 'o', start: 0 },
            { end: 3.6, to: 'west', arc: 0.07, start: 2.75 },
            { end: 4.67, to: { hand: 'invoker' }, arc: 0.044, start: 3.6 },
            { end: 5.7, to: 'o', arc: 0.028, start: 4.67 },
            { end: 6.61, to: 'lip', arc: 0.042, start: 5.7 },
            { end: 10, to: 'lip', start: 6.61 },
          ],
        },
        {
          from: 'o',
          moves: [
            { end: 2.75, to: 'o', start: 0 },
            { end: 3.82, to: 'cloud', arc: 0.074, start: 2.75 },
            { end: 4.65, to: 'e', arc: 0.037, start: 3.82 },
            { end: 5.5, to: { hand: 'forgemaster' }, arc: 0.053, start: 4.65 },
            { end: 6.61, to: 'lip', arc: 0.047, start: 5.5 },
            { end: 10, to: 'lip', start: 6.61 },
          ],
        },
      ],
      { show: 2.53, hide: 6.65 },
    ),
  ],
  fx(g, s, m) {
    shock(g, s, m.O, 2.78, ember3, 0.09);
    for (const t of [3.46, 4.35, 5.22, 6.09]) breath(g, s, m[1], m[2], t, t + 0.5, gold3, 0.037);
    knot(g, s, m[1], m[2], 5.46, 6.69, red2, -0.015);
    shock(g, s, m[0], 6.63, white2, 0.079);
  },
});
export const temperingFistAgainstNineLayersArt: WorldIllustration = run({
  place: 'iron',
  props: [
    prop('rings', 0.017, 0, 0, [
      { from: { hand: 'scout' }, moves: [{ end: 10, to: { hand: 'scout' }, start: 0 }] },
    ]),
    prop(
      'seal',
      0.015,
      null,
      [0, 1, 0],
      [
        {
          from: 'e',
          moves: [
            { end: 6.24, to: 'e', start: 0 },
            { end: 6.85, to: 'air', arc: 0.057, start: 6.24 },
            { end: 7.63, to: { hand: 'scout' }, arc: 0.042, start: 6.85 },
            { end: 10, to: { hand: 'scout' }, start: 7.63 },
          ],
        },
        {
          from: 'e',
          moves: [
            { end: 6.24, to: 'e', start: 0 },
            { end: 6.89, to: 'east', arc: 0.047, start: 6.24 },
            { end: 7.63, to: { hand: 'elder' }, arc: 0.034, start: 6.89 },
            { end: 10, to: { hand: 'elder' }, start: 7.63 },
          ],
        },
        {
          from: 'e',
          moves: [
            { end: 6.24, to: 'e', start: 0 },
            { end: 6.9, to: 'west', arc: 0.057, start: 6.24 },
            { end: 7.71, to: { hand: 'scout' }, arc: 0.047, start: 6.9 },
            { end: 10, to: { hand: 'scout' }, start: 7.71 },
          ],
        },
      ],
      { show: 6.17 },
    ),
  ],
  fx(g, s, m) {
    const h = s.hand(s.cast.scout),
      wall = m.O;
    for (const [i, t] of [2.23, 4.17, 6.19].entries()) {
      breath(g, s, h, wall, t, t + 0.22, white2, 5e-3);
      shock(g, s, wall, t + 0.22, i === 2 ? gold3 : ember3, 0.037 + i * 0.022);
      if (i < 2) breath(g, s, wall, h, t + 0.33, t + 0.67, red2, 0.019);
    }
    knot(g, s, s.hand(s.cast.elder), h, 4.47, 6.26, gold3, 0.023);
    blinking(g, s, m[1], 6.33, 8.29, gold3, 0.022);
  },
});
const forgingGear = (g, s) => {
  held(g, s, 0, 'tripod', 0.027);
  held(g, s, 1, s.returning ? 'sword' : 'needle', s.returning ? 0.036 : 0.019, -0.56);
};
export const temperingBladeInTwoHeatsArt: WorldIllustration = film({
  place: 'forge',
  gear: forgingGear,
  draw(g, s) {
    const face2 = src(s),
      toe = end(s),
      grip = s.hand(s.cast.rider),
      smith = s.hand(s.cast.forgemaster);
    const stand = curveAt(s, [
      [0, smith],
      [0.8, smith],
      [1.9, face2, 0.014],
      [7.9, face2],
      [8.62, smith, 0.017],
      [10, smith],
    ]);
    relic(g, 'tripod', stand, 0.027);
    const tip = off(face2, 0, -0.013);
    const path = s.v === 1 ? [toe, tip] : [tip, toe],
      first = path[0],
      other = path[1];
    const billet = curveAt(s, [
      [0, grip],
      [1.15, grip],
      [2.15, first, 0.026],
      [3.41, first],
      [4.1, other, 0.048],
      [5.3, other],
      [6.17, tip, 0.07],
      [7.15, tip],
      [8.08, grip, 0.029],
      [10, grip],
    ]);
    const cooled = s.at(6.4, 7.65),
      heat2 = s.window(1.65, 2.4, 6.38, 7.7);
    if (cooled < 1) relic(g, 'needle', billet, 0.019 + 9e-3 * heat2, -0.57);
    if (cooled > 1e-3) {
      g.save();
      g.globalAlpha *= cooled;
      relic(g, 'sword', billet, 0.036, -0.56);
      g.restore();
    }
    aura(g, billet, 0.023, ember4, heat2);
    blinking(g, s, tip, 1.33, 6.99, ember4, 0.04);
    for (const time of [2.22, 3.41, 4.12, 6.06]) {
      breath(g, s, time === 4.12 ? toe : tip, billet, time, time + 0.42, gold5, 0.024);
      shock(g, s, billet, time + 0.39, ember4, 0.034);
    }
    breath(g, s, smith, grip, 6.45, 7.3, sky4, 0.046);
  },
});
