import type {
  WorldIllustration,
  WorldComposition,
} from '../../../../../types/worldSceneIllustration';
import {
  blue,
  chalk,
  chosen,
  e,
  ease3,
  ember,
  flecks,
  gate,
  gold,
  halo,
  incident2,
  item,
  itemPath,
  jade3,
  landmark,
  offset3,
  paintSprite,
  pale,
  pinActor,
  pitch2,
  reach,
  scene,
  shadow,
  stroke,
  surface,
  tag,
} from '../shared/drawing';

function face(g: WorldComposition, p, verts, c, _edge3 = '#594c44') {
  paintSprite(g, 'ledge', p, 0.067, -0.14, 0.027);
}
export const cutSealAmbushArt: WorldIllustration = scene(
  (g, s) => {
    const { n, v } = s;
    const k = v === 0 ? 2 : v === 1 ? 1 : 0,
      seal = itemPath(s, 0, [
        [2.14, 2.83, 'v', 0.02],
        [3.38, 4.34, k],
        [5.34, 5.92, v === 2 ? 'd' : 'y', 0.028],
        [6.45, 7.04, 2],
        [8.14, 8.91, 0, 0.012],
      ]);
    tag(g, seal, '#99b7a0', 9e-3);
    if (n > 2.35 && n < 3.28) flecks(g, seal, ease3(n, 2.35, 3.28), pale, 0.018);
    if (v === 2 && n > 4.1 && n < 7.03) {
      const q = s.hand(s.cast.hunter);
      tag(g, q, '#986f62', 7e-3);
      halo(g, q, 0.012, ember, 0.48);
    }
  },
  (g, s) => s.held(0, (q) => tag(g, q, '#99b7a0', 9e-3)),
  null,
);
const finishAt = (x, y) => 0.5 + 0.43 * Math.sin(x * 2.2 + y * 1.9);
const steel = '#b1c1c4';
const stone = '#a89e91';
const paper = '#d6c9a6';
const ink4 = '#726377';
const unfinished = { acceptSite: (c) => finishAt(c.xy[0], c.xy[1]) < 0.48 };
function terraces(g: WorldComposition, s) {
  const k = ease3(s.n, 1.5, 2.61) * (1 - ease3(s.n, 6.6, 7.68));
  if (k < 0.01) return;
  for (let j = 0; j < 3; j++) {
    const p = reach(s.p('g'), s.p('r'), j * 0.3),
      u = ease3(s.n, 1.62 + j * 0.36, 2.31 + j * 0.36);
    g.save();
    g.globalAlpha *= k * u;
    face(
      g,
      p,
      [
        [-0.024, 4e-3],
        [-0.01, -8e-3],
        [0.02, -9e-3],
        [0.029, -2e-3],
        [8e-3, 6e-3],
      ],
      '#b4ada1',
      '#817884',
    );
    g.restore();
  }
}
function footprints(g: WorldComposition, s) {
  const fade2 = ease3(s.n, 1.01, 2.07) * (1 - ease3(s.n, 6.86, 8));
  for (let j = 0; j < 7; j++) {
    const p = reach(s.p('x'), s.p('g'), j / 7),
      a = fade2 * ease3(s.n, 1.16 + j * 0.19, 1.75 + j * 0.19);
    if (!a) continue;
    g.save();
    g.globalAlpha *= a * (s.v === 2 ? 0.58 : 0.78);
    shadow(g, offset3(p, j % 2 ? 1e-3 : -1e-3, j % 2 ? 6e-3 : -4e-3), 0.019, 8e-3, 0.9);
    g.restore();
  }
}
function fromPaint(s, i, start, back) {
  const a = s.actors[i],
    n = s.n;
  a.alpha = ease3(n, start, start + 0.77) * (1 - ease3(n, back, back + 0.77));
  pinActor(
    s,
    i,
    s.site.project(0.192, -0.05),
    Math.max(1 - ease3(n, start + 0.29, start + 1.05), ease3(n, back - 0.46, back + 0.53)),
  );
}
function stair(g: WorldComposition, s) {
  const n = s.n,
    fade2 = ease3(n, 0.74, 2.12) * (1 - ease3(n, 7.35, 8.54));
  if (!fade2) return;
  for (let j = 0; j < 4; j++) {
    const foot = landmark(s.site, 'rim')(0.058 - j * 0.041, 0.02 + j * 0.027),
      p = [foot[0], foot[1] * pitch2 - 7e-3 * j];
    const appear = ease3(n, 0.87 + j * 0.31, 1.52 + j * 0.34);
    const failed = j === (s.v === 2 ? 1 : 2) ? ease3(n, 3.02, 3.57) * (1 - ease3(n, 5.86, 6.7)) : 0;
    g.save();
    g.globalAlpha *= fade2 * appear * (1 - failed);
    face(
      g,
      p,
      [
        [-0.032, 0],
        [6e-3, -0.01],
        [0.03, -4e-3],
        [-9e-3, 7e-3],
      ],
      '#b1a895',
      '#68636e',
    );
    stroke(
      g,
      [offset3(p, -0.031, 1e-3), offset3(p, -9e-3, 8e-3), offset3(p, 0.03, -2e-3)],
      '#ddcfac',
      17e-4,
    );
    g.restore();
  }
}
export const missingThirdStepArt: WorldIllustration = incident2({
  items: [
    item('brush', '#a7abb8', [{ from: { hand: 'scribe' } }]),
    item('seal', chalk, [
      {
        from: { hand: 'scribe' },
        moves: [
          { start: 1.17, end: 2.31, to: 'g', arc: 0.012 },
          { start: 6.5, end: 8.02, to: { hand: 'scribe' } },
        ],
      },
      {
        from: { hand: 'scribe' },
        moves: [
          { start: 1.17, end: 2.31, to: 'g', arc: 0.012 },
          { start: 6.38, end: 7.44, to: { hand: 'scout' }, arc: 0.021 },
        ],
      },
      {
        from: { hand: 'scribe' },
        moves: [
          { start: 1.17, end: 2.31, to: 'g', arc: 0.012 },
          { start: 6.43, end: 7.43, to: { hand: 'rider' }, arc: 0.027 },
        ],
      },
    ]),
  ],
  effects: (v) =>
    chosen(
      v,
      [e('crack', 1.29, 3.83, '2', 'F', chalk), e('fall', 3, 4.36, 'F', 'y', '#b6a590')],
      [e('line', 4.15, 5.57, '1', '0', blue), e('pulse', 5.95, 7.13, '2', 'F', chalk)],
      [e('line', 3.9, 6.47, '$1', '0', chalk), e('ring', 6, 7.18, 'F', 'F', gold)],
      [e('pulse', 4.35, 6.2, '2', '1', jade3), e('line', 6, 7.43, '1', '0', blue)],
    ),
  finish: stair,
  actors(s) {
    const k = ease3(s.n, 2, 2.85) * (1 - ease3(s.n, 6.8, 7.87));
    if (!k) return;
    const collapsed = ease3(s.n, 3.02, 3.57) * (1 - ease3(s.n, 5.82, 6.76)),
      dest = landmark(s.site, 'rim')(-0.048, 0.075);
    pinActor(s, 0, dest, k);
    s.cast.scout.h += 0.035 * k - 0.085 * collapsed;
    if (s.v === 0) {
      const grip = ease3(s.n, 4.12, 4.96) * (1 - ease3(s.n, 6.05, 6.9));
      pinActor(s, 1, landmark(s.site, 'rim')(-0.069, 0.042), grip);
      s.cast.rider.h *= 1 - grip * 0.9;
    }
  },
});
export const brushStrokeStagArt: WorldIllustration = incident2({
  extra: { ...unfinished },
  items: [
    item('brush', ink4, [{ from: { hand: 'scribe' } }]),
    item('book', paper, [
      {
        from: { hand: 'hunter' },
        moves: [
          { start: 0.87, end: 1.77, to: 'g' },
          { start: 7.51, end: 8.56, to: { hand: 'hunter' } },
        ],
      },
      {
        from: { hand: 'hunter' },
        moves: [
          { start: 0.87, end: 1.77, to: 'g' },
          { start: 7.43, end: 8.54, to: { hand: 'scribe' } },
        ],
      },
      {
        from: { hand: 'hunter' },
        moves: [
          { start: 0.87, end: 1.77, to: 'g' },
          { start: 7.51, end: 8.56, to: { hand: 'hunter' } },
        ],
      },
    ]),
  ],
  actors: (s) => fromPaint(s, 2, 2.05, 7.01),
  finish: footprints,
  effects: (v) => [
    ['line', 1.11, 3.09, '$0', '$1', ink4],
    ['breath', 2.45, 3.64, '$1', '2', chalk],
    ['line', 5.67, 7.22, v === 1 ? '1' : '0', '2', jade3],
    ['pulse', 6.75, 7.87, '2', '$1', ink4],
  ],
});
export const portraitGateRejectsMasterArt: WorldIllustration = incident2({
  items: [
    item('brush', ink4, [{ from: { hand: 'scribe' } }]),
    item('seal', '#abc5b1', [
      {
        from: { hand: 'scout' },
        moves: [
          { start: 1.43, end: 2.32, to: 'F', arc: 0.023 },
          { start: 3.23, end: 4.05, to: 'y', arc: 0.054 },
          { start: 4.27, end: 5.13, to: { hand: 'scout' } },
          { start: 6.02, end: 6.75, to: 'F', arc: 0.02 },
          { start: 7.1, end: 7.95, to: { hand: 'scout' }, arc: 0.023 },
        ],
      },
      {
        from: { hand: 'scout' },
        moves: [
          { start: 1.43, end: 2.32, to: 'F', arc: 0.023 },
          { start: 3.31, end: 4.1, to: 'x', arc: 0.044 },
          { start: 4.34, end: 5.18, to: { hand: 'scribe' } },
          { start: 5.6, end: 6.34, to: 'F', arc: 0.025 },
          { start: 6.9, end: 7.75, to: { hand: 'scribe' }, arc: 0.021 },
        ],
      },
      {
        from: { hand: 'scout' },
        moves: [
          { start: 1.43, end: 2.32, to: 'F', arc: 0.023 },
          { start: 3.18, end: 4.03, to: 'r', arc: 0.049 },
          { start: 4.27, end: 5.03, to: { hand: 'scout' } },
          { start: 5.86, end: 6.49, to: 'F', arc: 0.031 },
          { start: 7, end: 7.92, to: { hand: 'scout' }, arc: 0.023 },
        ],
      },
    ]),
  ],
  finish(g, s) {
    const k = ease3(s.n, 1.5, 2.85) * (1 - ease3(s.n, 6.98, 8.28));
    if (!k) return;
    gate(g, surface(s), k, s.t);
  },
  effects: () => [
    ['line', 1.42, 2.93, '$0', 'F', ink4],
    ['strike', 2.8, 3.85, 'F', '$1', chalk],
    ['pulse', 4.35, 6.7, '$1', 'F', jade3],
    ['ring', 6.4, 7.57, 'F', 'F', gold],
  ],
});
export const unfinishedSwordTemperingArt: WorldIllustration = incident2({
  items: [
    item(
      'sword',
      steel,
      [
        {
          from: 'F',
          moves: [
            { start: 1.95, end: 2.96, to: { hand: 'forgemaster' }, arc: 0.024 },
            { start: 3.16, end: 3.97, to: 'e', arc: 0.051 },
            { start: 4.41, end: 5.08, to: { hand: 'forgemaster' } },
            { start: 5.57, end: 6.13, to: { hand: 'hunter' }, arc: 0.018 },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 2.13, end: 3.1, to: { hand: 'hunter' }, arc: 0.036 },
            { start: 3.31, end: 4.17, to: 'r', arc: 0.043 },
            { start: 4.46, end: 5.12, to: { hand: 'hunter' } },
            { start: 5.48, end: 6.25, to: 'F', arc: 0.026 },
            { start: 6.53, end: 7.47, to: { hand: 'forgemaster' }, arc: 0.036 },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 1.92, end: 2.9, to: { hand: 'forgemaster' }, arc: 0.023 },
            { start: 3.17, end: 4.03, to: 'b', arc: 0.06 },
            { start: 4.43, end: 5.12, to: { hand: 'hunter' } },
            { start: 5.84, end: 6.47, to: { hand: 'forgemaster' }, arc: 0.022 },
            { start: 7.19, end: 7.87, to: { hand: 'hunter' } },
          ],
        },
      ],
      { appear: [1.13, 1.79] },
    ),
    item('stone', stone, [
      {
        from: { hand: 'forgemaster' },
        moves: [
          { start: 0.63, end: 1.49, to: 'x' },
          { start: 7.6, end: 8.58, to: { hand: 'forgemaster' } },
        ],
      },
    ]),
  ],
  effects: () => [
    ['crack', 1.2, 3.16, 'F', 'g', chalk],
    ['fall', 2.82, 4.03, 'F', 'y', stone],
    ['pulse', 4.3, 6.07, 'F', '$0', jade3],
    ['strike', 5.56, 6.93, '$0', '$1', gold],
  ],
});
export const unwrittenFootprintDuelArt: WorldIllustration = incident2({
  extra: { ...unfinished },
  items: [
    item('seal', '#b8a478', [
      {
        from: { hand: 'scout' },
        moves: [
          { start: 0.82, end: 1.73, to: 'g' },
          { start: 7.62, end: 8.42, to: { hand: 'scout' } },
        ],
      },
    ]),
  ],
  actors: (s) => fromPaint(s, 2, 2.24, 7.03),
  finish: footprints,
  effects: () => [
    ['crack', 1.45, 2.96, 'g', 'x', chalk],
    ['breath', 2.39, 3.68, 'g', '2', ink4],
    ['line', 5.97, 7.31, '$0', '2', jade3],
    ['ring', 7.07, 7.98, 'g', 'g', chalk],
  ],
});
export const lastLeafOnThePencilBranchArt: WorldIllustration = incident2({
  items: [
    item(
      'needle',
      jade3,
      [
        {
          from: 'F',
          moves: [
            { start: 2.04, end: 3.12, to: { hand: 'scout' }, arc: 0.042 },
            { start: 3.24, end: 4.04, to: 'b', arc: 0.071 },
            { start: 4.56, end: 5.63, to: { hand: 'scout' } },
            { start: 6.16, end: 7.09, to: { hand: 'sage' } },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 2.21, end: 3.12, to: { hand: 'sage' }, arc: 0.034 },
            { start: 3.28, end: 4.04, to: 'l', arc: 0.058 },
            { start: 4.27, end: 5.02, to: { hand: 'sage' } },
            { start: 5.44, end: 6.49, to: { hand: 'scout' } },
          ],
        },
        {
          from: 'F',
          moves: [
            { start: 2.24, end: 3.2, to: 'b', arc: 0.088 },
            { start: 3.41, end: 4.54, to: 'F', arc: 0.042 },
            { start: 5.21, end: 6.11, to: { hand: 'scout' }, arc: 0.069 },
            { start: 6.43, end: 7.4, to: { hand: 'sage' } },
          ],
        },
      ],
      { appear: [1.23, 1.95] },
    ),
    item('gourd', '#ac9473', [{ from: { hand: 'sage' } }]),
  ],
  effects: () => [
    ['pour', 1.3, 2.79, '$1', 'F', jade3],
    ['fall', 2.8, 4.03, 'F', 'g', jade3],
    ['breath', 4.26, 6.32, 'F', '$0', jade3],
    ['pulse', 6.14, 7.55, '$0', '$1', gold],
  ],
});
export const paperDrawbridgeArt: WorldIllustration = incident2({
  items: [
    item('book', paper, [
      {
        from: { hand: 'scribe' },
        moves: [
          { start: 0.77, end: 1.68, to: 'x' },
          { start: 7.49, end: 8.58, to: { hand: 'scribe' } },
        ],
      },
    ]),
    item('spool', jade3, [
      {
        from: { hand: 'porter' },
        moves: [
          { start: 2.11, end: 2.8, to: 'g', arc: 0.036 },
          { start: 5.48, end: 6.38, to: { hand: 'porter' } },
        ],
      },
      {
        from: { hand: 'porter' },
        moves: [
          { start: 2.11, end: 2.8, to: 'g', arc: 0.036 },
          { start: 5.38, end: 6.25, to: { hand: 'scribe' } },
          { start: 7.08, end: 7.92, to: { hand: 'porter' } },
        ],
      },
      {
        from: { hand: 'porter' },
        moves: [
          { start: 2.11, end: 2.8, to: 'g', arc: 0.036 },
          { start: 3.28, end: 4.13, to: 'r', arc: 0.036 },
          { start: 4.45, end: 5.18, to: { hand: 'porter' } },
          { start: 6.27, end: 7.21, to: { hand: 'scribe' } },
        ],
      },
    ]),
  ],
  finish: terraces,
  actors(s) {
    const n = s.n,
      who = s.v === 1 ? 0 : 1,
      drop = ease3(n, 3.15, 3.8) * (1 - ease3(n, 4.8, 5.62));
    s.actors[who].h -= 0.045 * drop;
  },
  effects: () => [
    ['line', 1.48, 3.57, '$0', 'F', chalk],
    ['crack', 2.87, 4.19, 'F', 'g', ink4],
    ['line', 4.26, 6.78, '$1', 'F', jade3],
    ['ring', 6.4, 7.46, 'g', 'g', gold],
  ],
});
export const theRubbingKeepsItsOwnerArt: WorldIllustration = incident2({
  items: [
    item('book', paper, [
      {
        from: { hand: 'scribe' },
        moves: [
          { start: 1.29, end: 2.18, to: 'F', arc: 0.015 },
          { start: 6.42, end: 7.56, to: { hand: 'scribe' }, arc: 0.021 },
        ],
      },
      {
        from: { hand: 'scribe' },
        moves: [
          { start: 1.04, end: 1.79, to: { hand: 'sage' } },
          { start: 2, end: 2.75, to: 'F', arc: 0.016 },
          { start: 5.87, end: 6.88, to: { hand: 'sage' }, arc: 0.018 },
        ],
      },
      {
        from: { hand: 'scribe' },
        moves: [
          { start: 1.29, end: 2.18, to: 'F', arc: 0.016 },
          { start: 6.14, end: 7.15, to: { hand: 'scribe' }, arc: 0.027 },
        ],
      },
    ]),
    item('brush', ink4, [{ from: { hand: 'scribe' } }]),
  ],
  effects: (v) => [
    ['crack', 1.52, 3.2, '$1', 'F', ink4],
    ['line', 2.19, 5.46, 'F', v === 1 ? '1' : '0', ink4],
    ['pulse', 4.39, 6.13, '1', '$0', jade3],
    ['strike', 5.94, 7.06, '$0', 'F', chalk],
  ],
});
export const paintTheWoundClosedArt: WorldIllustration = incident2({
  items: [
    item('needle', steel, [
      {
        from: { hand: 'invoker' },
        moves: [
          { start: 1.33, end: 2.2, to: 'F', arc: 0.021 },
          { start: 3.12, end: 4.04, to: 'b', arc: 0.062 },
          { start: 4.41, end: 5.35, to: { hand: 'scout' } },
          { start: 5.78, end: 6.47, to: 'F', arc: 0.024 },
          { start: 7.04, end: 7.95, to: { hand: 'invoker' }, arc: 0.032 },
        ],
      },
      {
        from: { hand: 'invoker' },
        moves: [
          { start: 1.32, end: 2.15, to: 'F', arc: 0.023 },
          { start: 3.12, end: 3.97, to: 'r', arc: 0.044 },
          { start: 4.08, end: 5, to: { hand: 'scout' } },
          { start: 5.55, end: 6.24, to: 'F', arc: 0.027 },
          { start: 6.84, end: 7.66, to: { hand: 'scout' }, arc: 0.026 },
        ],
      },
      {
        from: { hand: 'invoker' },
        moves: [
          { start: 1.32, end: 2.17, to: 'F', arc: 0.024 },
          { start: 3.12, end: 4, to: 'e', arc: 0.04 },
          { start: 4.16, end: 5, to: { hand: 'invoker' } },
          { start: 5.52, end: 6.27, to: 'F', arc: 0.027 },
          { start: 6.71, end: 7.65, to: { hand: 'scout' }, arc: 0.032 },
        ],
      },
    ]),
    item('spool', jade3, [{ from: { hand: 'scout' } }]),
  ],
  effects: (v) => [
    ['crack', 1.19, 4.54, 'F', 'g', ink4],
    ['line', 1.44, 7.51, '$1', '$0', jade3],
    ['fall', 2.95, 4.12, 'F', 'g', stone],
    ['pulse', 5.49, 7.34, '$0', 'F', v === 1 ? gold : chalk],
  ],
});
