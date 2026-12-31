import type {
  WorldIllustration,
  WorldComposition,
} from '../../../../../types/worldSceneIllustration';
import {
  blue,
  bolt3,
  chosen,
  disc,
  e,
  ease3,
  ember,
  flecks,
  floorRing,
  frame,
  gold,
  halo,
  hide,
  ice3,
  incident2,
  item,
  itemPath,
  jade2,
  jade3,
  landmark,
  mark2,
  offset3,
  paintSprite,
  pinActor,
  propScale,
  reach,
  ruby,
  scene,
  stroke,
  sword2,
  worldMark,
} from '../shared/drawing';

function portal(g: WorldComposition, w, k, gap = 0) {
  if (k <= 0) return;
  paintSprite(g, 'firePool', w, 0.14 * k, 0, 0.057 * k);
  frame(g, 'prop-cinder', offset3(w, 0, -0.03 * k), 0.35 + gap * 0.27, 0.15 * k, 0.71);
}
export const breachAtTheFirelakeArt: WorldIllustration = scene(
  (g, s) => {
    const { n, v, p } = s,
      gate2 = p('g'),
      base2 = itemPath(s, 0, [
        [0.67, 1.65, 'x'],
        [9.15, 10.2, v === 0 ? 0 : 1],
      ]);
    disc(g, base2, 0.012, '#b8a880');
    if (n > 2.72 && n < 3.85) flecks(g, gate2, ease3(n, 2.72, 3.85), ember, 0.054);
    if (n > 7.7 && n < 9.25) {
      const beast = s.foot(s.cast.beast),
        tight = ease3(n, 7.7, 8.55);
      floorRing(g, beast, 0.047 - 0.026 * tight, ember, 0.8);
      bolt3(g, base2, beast, 0.1 + 0.79 * tight, jade2);
    }
  },
  (g, s) => s.held(s.returning && s.v !== 0 ? 1 : 0, (q) => disc(g, q, 0.012, '#b8a880')),
  (s) => {
    hide(s, 2, 2.55, 3.24, 8.69, 9.12);
    const m = worldMark(s, 'g'),
      w = 1 - ease3(s.n, 3.03, 3.49) + ease3(s.n, 8.02, 8.66);
    pinActor(s, 2, m, Math.min(1, w));
    s.cast.beast.h *= ease3(s.n, 3.03, 3.42) * (1 - ease3(s.n, 8.4, 8.84));
  },
  {
    terrainIllustration(g, s) {
      const n = s.beat + s.u,
        gate2 = mark2(s, 'g'),
        ring3 = ease3(n, 1, 2.44) * (1 - ease3(n, 8.75, 9.74));
      if (ring3 <= 1e-3) return;
      const base2 = mark2(s, 'x');
      portal(g, gate2, ring3, 0.5 * (1 - ease3(n, 8, 9)));
      g.save();
      g.globalAlpha *= ring3;
      stroke(g, [base2, mark2(s, 'v'), gate2], '#a78056', 26e-4);
      halo(g, reach(base2, gate2, (s.t * 0.53) % 1), 0.013, ember, 0.84);
      g.restore();
    },
  },
);
export const swordThatDrinksHeatArt: WorldIllustration = scene(
  (g, s) => {
    const { n, v, p } = s,
      blade3 = itemPath(s, 0, [
        [0.68, 1.52, 'x'],
        [2.88, 3.82, v === 2 ? 1 : 0],
        [4.28, 5.01, v === 1 ? 'r' : 'y'],
        [5.1, 5.87, 1],
        [8.12, 8.86, v === 1 ? 1 : 0],
      ]);
    const cool = ease3(n, 6.79, 8.22),
      hot = ease3(n, 1.67, 2.95) * (1 - cool),
      c = hot > 0.37 ? ember : '#b1c9bf';
    const angle = -0.17 - 0.5 * ease3(n, 3.21, 3.94) + Math.PI * 1.5 * ease3(n, 4.18, 4.98);
    sword2(g, blade3, angle, c);
    const tip = offset3(
      blade3,
      0.031 * propScale * Math.cos(angle),
      0.031 * propScale * Math.sin(angle),
    );
    if (hot) halo(g, tip, 0.032, '#ffa26b', hot * 0.82);
    for (const when of [1.86, 2.31, 2.74])
      flecks(g, tip, ease3(n, when, when + 0.28), ember, 0.024);
    if (n > 3.68 && n < 5.15)
      bolt3(g, tip, s.hand(s.actors[v === 2 ? 2 : 1]), ease3(n, 3.68, 5.15), ember);
    if (n > 6.8 && n < 8.54) {
      const h = s.hand(s.cast.invoker);
      bolt3(g, h, tip, ease3(n, 6.8, 8.54), jade2);
      floorRing(g, p('y'), 0.026, ice3, 0.7);
    }
  },
  (g, s) =>
    s.held(s.returning && s.v === 1 ? 1 : 0, (q) =>
      sword2(g, q, s.returning ? -0.67 + Math.PI * 1.5 : -0.17, '#b1c9bf'),
    ),
  null,
);
const heat = '#f1a65f';
const ore = '#b79c88';
const brass2 = '#ccac73';
function hideAtCover(s, i, beg, out, back, end2) {
  const a = s.actors[i],
    n = s.n,
    k = 1 - ease3(n, beg, out) + ease3(n, back, end2);
  a.alpha = ease3(n, beg, out) * (1 - ease3(n, back, end2));
  pinActor(s, i, landmark(s.site, 'rim')(-0.04, 0.14), Math.min(1, k));
}
export const fireReturnsThePillArt: WorldIllustration = incident2({
  items: [
    item('censer', '#a58d71', [
      {
        from: { hand: 'sage' },
        moves: [
          { start: 0.6, end: 1.46, to: 'x' },
          { start: 8.12, end: 8.95, to: { hand: 'sage' } },
        ],
      },
    ]),
    item(
      'pill',
      gold,
      [
        {
          from: 'F',
          moves: [
            { start: 2.08, end: 2.92, to: { hand: 'sage' }, arc: 0.042 },
            { start: 3.13, end: 3.82, to: 'e', arc: 0.059 },
            { start: 4.37, end: 5.85, to: { hand: 'scout' }, arc: 0.03 },
            { start: 6.61, end: 7.45, to: { hand: 'sage' }, arc: 0.014 },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 2.18, end: 3, to: { hand: 'sage' }, arc: 0.035 },
            { start: 3.1, end: 3.85, to: 'b', arc: 0.078 },
            { start: 4.43, end: 5.7, to: { hand: 'scout' }, arc: 0.035 },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 2.18, end: 3, to: { hand: 'sage' }, arc: 0.035 },
            { start: 3.17, end: 3.9, to: 'b', arc: 0.09 },
            { start: 4.25, end: 5.25, to: { hand: 'scout' }, arc: 0.048 },
            { start: 7.17, end: 8.08, to: { hand: 'sage' }, arc: 0.016 },
          ],
        },
      ],
      { appear: [1.4, 1.95], consumedByTake: [[7.49, 7.78], null, null] },
    ),
  ],
  effects: (v) =>
    chosen(
      v,
      [e('pour', 1.64, 3.16, 'F', '$0', heat), e('ring', 2.5, 3.57, '$0', '$0', heat)],
      [e('pulse', 4, 5.88, '$0', '$1', gold), e('breath', 6.79, 7.82, '$1', '0', jade3)],
      [e('strike', 3.32, 4.25, '$1', '1', heat), e('pour', 6.07, 7.25, '0', '$1', jade3)],
      [e('line', 4.12, 6.53, '0', '$1', heat), e('breath', 7.22, 8.15, '$1', '0', gold)],
    ),
});
export const cinderEggShellArt: WorldIllustration = incident2({
  items: [
    item(
      'egg',
      '#f1b57f',
      [
        {
          from: 'F',
          moves: [
            { start: 2.08, end: 3.03, to: { hand: 'scout' }, arc: 0.034 },
            { start: 3.3, end: 4.01, to: 'x', arc: 0.028 },
            { start: 5.01, end: 5.85, to: { hand: 'scout' } },
            { start: 7.75, end: 8.53, to: { hand: 'invoker' } },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 2.34, end: 4.28, to: 'r', arc: 0.091 },
            { start: 5, end: 5.83, to: { hand: 'invoker' } },
            { start: 7.29, end: 8.17, to: { hand: 'scout' } },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 3.51, end: 4.92, to: { hand: 'invoker' }, arc: 0.065 },
            { start: 5.08, end: 5.89, to: { hand: 'scout' } },
            { start: 6.53, end: 7.5, to: { hand: 'invoker' }, arc: 0.052 },
          ],
        },
      ],
      { appear: [1.74, 2.24] },
    ),
    item('fan', '#a2bcb4', [{ from: { hand: 'invoker' } }]),
  ],
  effects: (v) => [
    ['crack', 1.1, 3.17, 'x', 'F', heat],
    ['fall', 2.65, 3.85, 'F', 'g', ore],
    [v === 2 ? 'strike' : 'breath', 4, 6.12, '1', '$0', v === 2 ? heat : blue],
    ['ring', 6.21, 7.74, '$0', '$0', gold],
  ],
});
export const breathBeneathTheAshArt: WorldIllustration = incident2({
  items: [
    item('flute', brass2, [
      {
        from: { hand: 'scout' },
        moves: [
          { start: 1.4, end: 2.18, to: 'y' },
          { start: 4.37, end: 5.12, to: { hand: 'scout' } },
        ],
      },
      {
        from: { hand: 'scout' },
        moves: [
          { start: 1.9, end: 2.76, to: 'F' },
          { start: 5.02, end: 6.03, to: { hand: 'scout' } },
        ],
      },
      {
        from: { hand: 'scout' },
        moves: [
          { start: 1.61, end: 2.47, to: 'y' },
          { start: 6.21, end: 7.08, to: { hand: 'sage' } },
          { start: 8.04, end: 8.93, to: { hand: 'scout' } },
        ],
      },
    ]),
  ],
  effects: (v) => [
    ['breath', 1.2, 3.09, 'F', '0', heat],
    ['crack', 2.55, 4.01, 'F', 'u', ore],
    ['fall', 3.1, 4.02, 'F', 'x', ore],
    ['pulse', 4.28, 6.57, '$0', 'F', v === 1 ? jade3 : gold],
    ['breath', 6.15, 8.13, 'F', v === 1 ? '1' : '0', gold],
  ],
});
export const firelineSwordFerryArt: WorldIllustration = incident2({
  items: [item('spool', brass2, [{ from: { hand: 'porter' } }])],
  actors(s) {
    const n = s.n,
      b = ease3(n, 2.2, 3) * (1 - ease3(n, 7.09, 7.9));
    s.cast.rider.h *= 1 - 0.72 * b;
    const rider = s.cast.rider,
      passenger = s.cast.porter,
      lift = ease3(n, s.v === 1 ? 5.3 : 5.08, 5.97) * (1 - ease3(n, 7.04, 7.85));
    pinActor(s, 1, [rider.x - (rider.vx < 0 ? -0.028 : 0.028), rider.z + 0.012], lift);
    passenger.h += (rider.h - passenger.h) * lift;
    passenger.sword = void 0;
  },
  effects: (v) => [
    ['fall', 2.55, 3.86, 'F', 'v', heat],
    ['line', 3.7, 5.99, '$0', '0', brass2],
    ['pulse', 5.51, 7.1, 'F', '0', heat],
    ['ring', 7, 7.9, 'y', 'y', v === 1 ? jade3 : gold],
  ],
});
export const moltenSealMouldArt: WorldIllustration = incident2({
  items: [
    item('censer', ore, [
      {
        from: { hand: 'forgemaster' },
        moves: [
          { start: 0.6, end: 1.59, to: 'x' },
          { start: 8.07, end: 8.87, to: { hand: 'forgemaster' } },
        ],
      },
    ]),
    item(
      'seal',
      gold,
      [
        {
          from: 'F',
          moves: [
            { start: 1.89, end: 2.74, to: 'x', arc: 0.018 },
            { start: 3.12, end: 4.47, to: 'b', arc: 0.074 },
            { start: 5.18, end: 6.16, to: { hand: 'scribe' } },
            { start: 6.29, end: 6.89, to: 'x', arc: 0.025 },
            { start: 7.23, end: 8.3, to: { hand: 'scribe' } },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 1.89, end: 2.74, to: 'x', arc: 0.018 },
            { start: 3.11, end: 3.92, to: 'l', arc: 0.066 },
            { start: 4.29, end: 5.07, to: { hand: 'forgemaster' } },
            { start: 6.97, end: 7.75, to: { hand: 'scribe' } },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 1.89, end: 2.74, to: 'x', arc: 0.018 },
            { start: 3.23, end: 4.27, to: 'b', arc: 0.052 },
            { start: 4.79, end: 5.68, to: { hand: 'scribe' } },
            { start: 6.19, end: 6.93, to: 'x', arc: 0.033 },
            { start: 7.18, end: 8.17, to: { hand: 'forgemaster' } },
          ],
        },
      ],
      { appear: [1.76, 2.18] },
    ),
  ],
  effects: (v) => [
    ['pour', 1.24, 3.26, 'F', '$0', heat],
    ['ring', 2.47, 3.68, '$0', '$0', gold],
    ['line', 4.4, 6.72, v === 1 ? '0' : '1', '$1', jade3],
    ['strike', 6.37, 7.42, '$1', '$0', heat],
  ],
});
export const ridgeAnswersTheBellArt: WorldIllustration = incident2({
  items: [
    item('bell', brass2, [{ from: { hand: 'elder' } }]),
    item(
      'bell',
      '#a79487',
      [
        {
          from: 'F',
          moves: [
            { start: 4.77, end: 6.04, to: { hand: 'hunter' }, arc: 0.036 },
            { start: 7.01, end: 7.9, to: { hand: 'elder' } },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 4.16, end: 5.04, to: 'x', arc: 0.035 },
            { start: 6.1, end: 7.02, to: { hand: 'hunter' } },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 4.18, end: 5.47, to: 'b', arc: 0.051 },
            { start: 5.56, end: 6.45, to: { hand: 'hunter' } },
            { start: 7.06, end: 7.85, to: { hand: 'elder' } },
          ],
        },
      ],
      { appear: [2.25, 3.13] },
    ),
  ],
  effects: (v) => [
    ['pulse', 1.7, 2.92, '$0', 'F', gold],
    ['ring', 2.3, 3.65, 'F', 'F', heat, 0.075],
    ['fall', 3.02, 4.02, 'F', 'y', ore],
    ['pulse', 4.28, 6.75, '$1', '$0', v === 2 ? ruby : gold],
    ['ring', 6.9, 7.94, '$1', '$1', gold],
  ],
});
export const ashHoundAndTheCoalArt: WorldIllustration = incident2({
  items: [
    item(
      'stone',
      '#bf7058',
      [
        {
          from: 'F',
          moves: [
            { start: 1.15, end: 2.18, to: { hand: 'scout' } },
            { start: 3.22, end: 4.04, to: 'x', arc: 0.05 },
            { start: 5.29, end: 6.57, to: 'F', arc: 0.037 },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 1.15, end: 2.18, to: { hand: 'scout' } },
            { start: 3.25, end: 4.17, to: 'a', arc: 0.04 },
            { start: 5.78, end: 6.55, to: { hand: 'scout' } },
            { start: 6.8, end: 7.72, to: 'F', arc: 0.036 },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 1.15, end: 2.18, to: { hand: 'scout' } },
            { start: 3.07, end: 3.95, to: 'u', arc: 0.032 },
            { start: 5.06, end: 5.95, to: { hand: 'hunter' } },
            { start: 6.24, end: 7.46, to: 'F', arc: 0.028 },
          ],
        },
      ],
      { appear: [0.89, 1.48], disappear: [7.56, 8.36] },
    ),
  ],
  actors(s) {
    hideAtCover(s, 2, 1.88, 2.62, 6.77, 7.66);
  },

  effects: () => [
    ['fall', 1.12, 2.42, 'F', 'g', heat],
    ['breath', 2.8, 3.95, '2', '$0', heat],
    ['pulse', 5.35, 7.04, '$0', 'F', gold],
  ],
});
export const quenchTheFireMeridianArt: WorldIllustration = incident2({
  items: [
    item('gourd', '#a19071', [
      {
        from: { hand: 'sage' },
        moves: [
          { start: 4.2, end: 5.03, to: { hand: 'invoker' } },
          { start: 7, end: 8.13, to: { hand: 'sage' } },
        ],
      },
      { from: { hand: 'sage' } },
      {
        from: { hand: 'sage' },
        moves: [
          { start: 4.6, end: 5.8, to: { hand: 'invoker' } },
          { start: 7.12, end: 8.18, to: { hand: 'sage' } },
        ],
      },
    ]),
  ],
  actors(s) {
    s.cast.invoker.h *= 0.42;
  },
  effects: (v) => [
    ['breath', 1.56, 3.3, 'F', '0', heat],
    ['strike', 3, 3.99, 'F', v === 1 ? '1' : '0', heat],
    ['pour', 4.35, 5.98, '$0', v === 1 ? '1' : '0', blue],
    ['breath', 6, 7.68, 'F', '0', gold],
    ['ring', 6.73, 8.08, 'u', 'u', jade3, 0.06],
  ],
});
