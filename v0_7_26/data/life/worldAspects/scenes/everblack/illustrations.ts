import type { WorldIllustration } from '../../../../../types/worldSceneIllustration';
import {
  blue,
  bolt3,
  book,
  chalk,
  chosen,
  disc,
  e,
  ease3,
  gold,
  halo,
  hide,
  incident2,
  item,
  itemPath,
  jade3,
  pale,
  pinActor,
  reach,
  ruby,
  scene,
  shard,
  stroke,
  tether2,
  worldMark,
} from '../shared/drawing';

const shade2 = '#8e78a2';
export const forbiddenMirrorFormArt: WorldIllustration = scene(
  (g, s) => {
    const { n, v } = s,
      page = itemPath(s, 0, [
        [0.85, 1.9, 'x'],
        [9.18, 10.24, v === 1 ? 1 : 0],
      ]);
    book(g, page, ease3(n, 0.65, 1.61) * (1 - ease3(n, 8.84, 9.78)));
    if (n > 2 && n < 3.95) {
      const f = ease3(n, 2, 3.95);
      tether2(g, page, s.foot(s.cast.mirror), -0.019 * Math.sin(Math.PI * f), shade2);
      halo(g, page, 0.035, shade2, Math.sin(Math.PI * f));
    }
    if (n > 7.3 && n < 9.48) {
      const k = ease3(n, 7.3, 9.48);
      stroke(g, [s.hand(s.cast.scribe), s.foot(s.cast.mirror), page], shade2, 26e-4);
      const q = reach(s.foot(s.cast.mirror), page, k, 0.022);
      shard(g, q, shade2, 9e-3);
      halo(g, q, 0.018, shade2, 0.69);
    }
  },
  (g, s) => s.held(s.returning && s.v === 1 ? 1 : 0, (q) => book(g, q, 0)),
  (s) => {
    const { n } = s;
    hide(s, 2, 2, 3.38, 8.5, 9.65);
    s.cast.mirror.alpha = (s.cast.mirror.alpha ?? 1) * 0.8;
    pinActor(s, 2, worldMark(s, 'x'), Math.max(1 - ease3(n, 2.27, 3.75), ease3(n, 8.18, 9.49)));
  },
);
export const lightningInTwoCupsArt: WorldIllustration = scene(
  (g, s) => {
    const { n, v, p } = s,
      a = itemPath(s, 0, [
        [0.73, 1.57, 'x'],
        [8.11, 9.12, 0],
      ]),
      b = itemPath(s, 1, [
        [0.78, 1.72, 'y'],
        [4.15, 4.89, 1],
        [5.08, 5.97, 'b'],
        [8.13, 9.15, 1],
      ]);
    for (const [i, q] of [a, b].entries()) {
      disc(g, q, 9e-3, pale);
      if (n > 2 + i * 0.41 && n < 8.86) {
        const charge = ease3(n, 2 + i * 0.5, 2.85 + i * 0.5);
        halo(g, q, 0.021 + 0.01 * charge, '#efc574', charge * 0.8);
      }
    }
    const first = s.site.focus,
      source = first ? reach(p('c'), [first[0], first[1] * 0.6549], 0.63) : p('A');
    for (const [t, from, to] of [
      [2.1, source, a],
      [2.67, a, b],
      [3.09, b, s.hand(s.actors[v === 1 ? 0 : 1])],
      [4.2, s.hand(s.cast.sage), b],
      [5.52, a, b],
      [6.42, b, a],
      [7.18, a, b],
      [7.79, b, a],
    ])
      bolt3(g, from, to, ease3(n, t, t + 0.23), '#d9b777');
  },
  (g, s) => {
    for (const i of [0, 1]) s.held(i, (q) => disc(g, q, 9e-3, pale));
  },
);
const brass = '#bea16a';
const steel2 = '#afbec1';
function emerge(s, i, enter, exit) {
  const a = s.actors[i],
    n = s.n,
    k = ease3(n, enter, enter + 0.65) * (1 - ease3(n, exit, exit + 0.72));
  a.alpha = k * 0.87;
  const [x, y] = s.site.project(0.12, -0.13);
  pinActor(
    s,
    i,
    [x, y],
    Math.max(1 - ease3(n, enter + 0.26, enter + 1.13), ease3(n, exit - 0.47, exit + 0.45)),
  );
}
export const pillarThatStealsSwordsArt: WorldIllustration = incident2({
  items: [
    item('sword', '#c2c4b3', [
      {
        from: { hand: 'hunter' },
        moves: [
          { start: 1.9, end: 3.06, to: 'F', arc: 0.035 },
          { start: 5.7, end: 7.2, to: { hand: 'hunter' }, arc: 0.042 },
          { start: 8.17, end: 8.86, to: { hand: 'invoker' } },
        ],
      },
      {
        from: { hand: 'hunter' },
        moves: [
          { start: 1.87, end: 3.2, to: 'F', arc: 0.035 },
          { start: 5.15, end: 6.25, to: 'x', arc: 0.065 },
          { start: 6.66, end: 7.52, to: { hand: 'hunter' } },
        ],
      },
      {
        from: { hand: 'hunter' },
        moves: [
          { start: 1.91, end: 3.07, to: 'F', arc: 0.04 },
          { start: 5.01, end: 6.11, to: 'r', arc: 0.085 },
          { start: 6.49, end: 7.5, to: { hand: 'hunter' } },
        ],
      },
    ]),
    item('seal', jade3, [
      {
        from: { hand: 'invoker' },
        moves: [
          { start: 0.86, end: 1.72, to: 'y' },
          { start: 7.71, end: 8.62, to: { hand: 'invoker' } },
        ],
      },
    ]),
  ],
  effects: (v) =>
    chosen(
      v,
      [e('line', 1.58, 3.72, 'F', '$0', gold), e('ring', 2.56, 3.68, 'F', 'F', gold)],
      [e('pulse', 4.21, 6.87, '$1', 'F', jade3), e('strike', 6, 6.96, '0', 'F', gold)],
      [e('pour', 4.1, 5.91, 'F', '$1', gold), e('strike', 5.67, 6.76, '$1', '$0', blue)],
      [e('strike', 4.17, 5.62, '1', 'F', ruby), e('line', 5.8, 7.04, '0', '$0', jade3)],
    ),
});
export const obsidianArrowTurnsArt: WorldIllustration = incident2({
  items: [
    item('arrow', steel2, [
      {
        from: { hand: 'hunter' },
        moves: [
          { start: 2.31, end: 2.66, to: 'F', arc: 0.014 },
          { start: 3, end: 3.38, to: 'r', arc: 0.028 },
          { start: 4.51, end: 5.04, to: { hand: 'scout' } },
          { start: 5.4, end: 5.85, to: { hand: 'hunter' }, arc: 0.023 },
          { start: 6.07, end: 6.45, to: 'F', arc: 0.026 },
          { start: 6.75, end: 7.37, to: { hand: 'scout' }, arc: 0.024 },
        ],
      },
      {
        from: { hand: 'hunter' },
        moves: [
          { start: 2.31, end: 2.66, to: 'F', arc: 0.014 },
          { start: 3, end: 3.46, to: 'e', arc: 0.05 },
          { start: 4.05, end: 4.8, to: { hand: 'hunter' } },
          { start: 5.6, end: 6.04, to: 'F', arc: 0.023 },
          { start: 6.35, end: 7, to: { hand: 'scout' }, arc: 0.022 },
        ],
      },
      {
        from: { hand: 'hunter' },
        moves: [
          { start: 2.31, end: 2.66, to: 'F', arc: 0.014 },
          { start: 3.15, end: 3.68, to: 'b', arc: 0.035 },
          { start: 4.35, end: 4.98, to: { hand: 'scout' } },
          { start: 5.1, end: 5.5, to: { hand: 'hunter' }, arc: 0.031 },
          { start: 5.69, end: 6.14, to: 'F', arc: 0.028 },
          { start: 6.36, end: 7.05, to: { hand: 'scout' }, arc: 0.029 },
        ],
      },
    ]),
    item('seal', '#aab7a6', [
      {
        from: { hand: 'scout' },
        moves: [
          { start: 1, end: 1.8, to: 'y' },
          { start: 7.1, end: 7.86, to: { hand: 'scout' } },
        ],
      },
    ]),
  ],
  effects: (v) => [
    ['pulse', 1.43, 2.48, '$1', 'F', gold],
    ['strike', 2.7, 3.6, 'F', '$0', gold],
    ['line', 4.24, 5.7, '$1', 'F', jade3],
    ['strike', 6.12, 7.12, 'F', v === 1 ? '1' : '$1', gold],
  ],
});
export const rubyShadowStepsOutArt: WorldIllustration = incident2({
  items: [
    item('mirror', '#aa909e', [
      {
        from: { hand: 'scribe' },
        moves: [
          { start: 1.14, end: 1.88, to: 'y' },
          { start: 7.63, end: 8.58, to: { hand: 'scribe' } },
        ],
      },
    ]),
  ],
  actors: (s) => emerge(s, 2, 1.9, 7.2),

  effects: (v) => [
    ['pulse', 1.22, 2.9, '$0', 'F', ruby],
    ['line', 2.48, 3.75, 'F', '2', ruby],
    ['line', 6.39, 7.91, '$0', '2', v === 2 ? gold : chalk],
    ['pulse', 7.1, 8.1, '2', 'F', ruby],
  ],
});
export const fingerprintsInObsidianArt: WorldIllustration = incident2({
  items: [
    item('mask', '#ad8e83', [
      {
        from: { hand: 'invoker' },
        moves: [
          { start: 1.2, end: 2, to: 'y' },
          { start: 4.17, end: 4.94, to: 'F', arc: 0.022 },
          { start: 6.8, end: 7.64, to: { hand: 'invoker' } },
        ],
      },
      {
        from: { hand: 'invoker' },
        moves: [
          { start: 1.16, end: 2.02, to: 'F', arc: 0.017 },
          { start: 4.07, end: 4.83, to: 'y', arc: 0.016 },
          { start: 6.75, end: 7.48, to: { hand: 'invoker' } },
        ],
      },
      {
        from: { hand: 'invoker' },
        moves: [
          { start: 1.18, end: 1.95, to: 'y' },
          { start: 5.1, end: 5.9, to: 'F', arc: 0.022 },
          { start: 7.04, end: 7.81, to: { hand: 'elder' }, arc: 0.018 },
        ],
      },
    ]),
  ],
  effects: (v) => [
    ['strike', 2.16, 2.94, v === 2 ? '1' : '0', 'F', gold],
    ['strike', 3.07, 3.89, 'F', v === 0 ? '1' : '0', ruby],
    ['line', 4.49, 5.99, 'F', '$0', ruby],
    ['strike', 6.2, 7.08, '$0', 'F', gold],
  ],
});
export const shadowHoundLosesScentArt: WorldIllustration = incident2({
  items: [
    item('gourd', '#ae946f', [
      {
        from: { hand: 'scout' },
        moves: [
          { start: 1.04, end: 1.81, to: 'y' },
          { start: 4.28, end: 5, to: { hand: 'scout' } },
          { start: 5.32, end: 5.97, to: 'F', arc: 0.024 },
          { start: 7.22, end: 8.14, to: { hand: 'scout' } },
        ],
      },
      {
        from: { hand: 'scout' },
        moves: [
          { start: 1.04, end: 1.81, to: 'x' },
          { start: 3.77, end: 4.38, to: { hand: 'hunter' } },
          { start: 4.71, end: 5.36, to: 'y', arc: 0.038 },
          { start: 6.07, end: 6.81, to: { hand: 'scout' } },
        ],
      },
      {
        from: { hand: 'scout' },
        moves: [
          { start: 1.04, end: 1.81, to: 'y' },
          { start: 4.32, end: 5.08, to: { hand: 'scout' } },
          { start: 5.31, end: 5.94, to: 'F', arc: 0.024 },
          { start: 7.29, end: 8.12, to: { hand: 'scout' } },
        ],
      },
    ]),
  ],
  actors: (s) => emerge(s, 2, 1.85, 7.02),

  effects: () => [
    ['breath', 1.8, 3.38, '$0', 'F', chalk],
    ['breath', 3.23, 4.94, '$0', '2', ruby],
    ['breath', 5.21, 6.97, '$0', 'F', jade3],
  ],
});
export const groundThePillarChainArt: WorldIllustration = incident2({
  items: [
    item('chain', brass, [
      {
        from: { hand: 'forgemaster' },
        moves: [
          { start: 0.69, end: 1.86, to: 'F', arc: 0.016 },
          { start: 3.08, end: 3.95, to: 'e', arc: 0.085 },
          { start: 4.09, end: 4.88, to: { hand: 'forgemaster' } },
          { start: 5.25, end: 5.88, to: 'x' },
          { start: 7.5, end: 8.42, to: { hand: 'forgemaster' } },
        ],
      },
      {
        from: { hand: 'forgemaster' },
        moves: [
          { start: 0.69, end: 1.86, to: 'F', arc: 0.016 },
          { start: 3.1, end: 4.02, to: 'r', arc: 0.061 },
          { start: 4.58, end: 5.24, to: { hand: 'scout' } },
          { start: 6.08, end: 6.88, to: 'x' },
          { start: 7.5, end: 8.42, to: { hand: 'forgemaster' } },
        ],
      },
      {
        from: { hand: 'forgemaster' },
        moves: [
          { start: 0.69, end: 1.86, to: 'F', arc: 0.016 },
          { start: 3.1, end: 4.02, to: 'r', arc: 0.061 },
          { start: 4.68, end: 5.38, to: { hand: 'scout' } },
          { start: 6.08, end: 6.88, to: 'y' },
          { start: 7.5, end: 8.42, to: { hand: 'scout' } },
        ],
      },
    ]),
    item('needle', steel2, [
      {
        from: { hand: 'scout' },
        moves: [
          { start: 1.22, end: 2.12, to: 'y' },
          { start: 7.49, end: 8.43, to: { hand: 'scout' } },
        ],
      },
    ]),
  ],
  effects: () => [
    ['line', 1.1, 3.72, '0', '$0', brass],
    ['strike', 2.4, 4.09, 'F', '$0', gold],
    ['line', 4.24, 7.55, 'F', '$0', brass],
    ['strike', 5.78, 7.29, '$0', '$1', blue],
  ],
});
export const mothInRubyLanternArt: WorldIllustration = incident2({
  items: [
    item('lantern', '#ad8667', [
      {
        from: { hand: 'scout' },
        moves: [
          { start: 0.82, end: 1.64, to: 'y' },
          { start: 7.07, end: 7.96, to: { hand: 'scout' } },
        ],
      },
    ]),
    item(
      'ruby',
      '#f2cc9c',
      [
        {
          from: 'F',
          moves: [
            { start: 2.09, end: 3.03, to: { hand: 'scribe' }, arc: 0.043 },
            { start: 3.22, end: 4.66, to: 'r', arc: 0.085 },
            { start: 4.98, end: 5.88, to: { hand: 'scout' }, arc: 0.044 },
            { start: 6.15, end: 6.93, to: 'y' },
            { start: 7.07, end: 7.96, to: { hand: 'scout' } },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 2.13, end: 3.08, to: { hand: 'scout' }, arc: 0.036 },
            { start: 3.3, end: 4.56, to: 'b', arc: 0.105 },
            { start: 5.18, end: 6.39, to: { hand: 'scout' }, arc: 0.054 },
            { start: 6.54, end: 7, to: 'y' },
            { start: 7.07, end: 7.96, to: { hand: 'scout' } },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 2.1, end: 3, to: { hand: 'scribe' }, arc: 0.047 },
            { start: 3.25, end: 4.5, to: 'b', arc: 0.083 },
            { start: 4.9, end: 5.6, to: { hand: 'scout' }, arc: 0.042 },
            { start: 6.03, end: 7.05, to: 'F', arc: 0.043 },
          ],
        },
      ],
      { appear: [1.7, 2.16], disappear: [7.05, 7.63] },
    ),
  ],
  effects: (v) => [
    ['pulse', 1.15, 2.4, '$0', 'F', gold],
    ['breath', 2.45, 5.86, 'F', '$1', ruby],
    ['line', 5.09, 6.79, '$0', '$1', gold],
    ['ring', 6.52, 7.92, v === 2 ? 'F' : '$0', 'F', ruby],
  ],
});
export const goldSeamSurgeryArt: WorldIllustration = incident2({
  items: [
    item(
      'needle',
      steel2,
      [
        {
          from: 'F',
          moves: [
            { start: 2.2, end: 3.04, to: { hand: 'sage' }, arc: 0.01 },
            { start: 3.18, end: 3.76, to: 'F', arc: 0.027 },
            { start: 5.38, end: 6.22, to: { hand: 'sage' }, arc: 0.021 },
            { start: 6.79, end: 7.48, to: { hand: 'scribe' } },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 2.25, end: 3.15, to: { hand: 'scribe' }, arc: 0.02 },
            { start: 3.38, end: 4.04, to: 'r', arc: 0.061 },
            { start: 4.27, end: 5.13, to: { hand: 'scribe' } },
            { start: 5.6, end: 6.25, to: 'F', arc: 0.025 },
            { start: 6.68, end: 7.68, to: { hand: 'sage' }, arc: 0.033 },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 2.27, end: 3.08, to: { hand: 'sage' }, arc: 0.021 },
            { start: 3.22, end: 3.88, to: 'F', arc: 0.035 },
            { start: 5.05, end: 5.96, to: { hand: 'scribe' }, arc: 0.022 },
            { start: 6.12, end: 6.83, to: 'b', arc: 0.038 },
            { start: 7.06, end: 7.73, to: { hand: 'scribe' } },
          ],
        },
      ],
      { appear: [1.18, 1.86] },
    ),
    item('spool', '#acaa8d', [{ from: { hand: 'scribe' } }]),
  ],
  effects: (v) => [
    ['line', 1.46, 3.76, '$1', '$0', brass],
    ['strike', 2.75, 3.9, 'F', v === 1 ? '1' : '0', gold],
    ['line', 4.04, 7.04, '$1', '$0', brass],
    ['pulse', 5.01, 7.52, 'F', '$0', blue],
  ],
});
