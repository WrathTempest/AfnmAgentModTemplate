import type {
  WorldIllustration,
  WorldComposition,
} from '../../../../../types/worldSceneIllustration';
import {
  burst,
  frame,
  glow,
  mark,
  paintProp,
  paintSprite,
  pitch2,
  propScale,
  ribbon,
  ring,
  ripple,
  shadow,
} from '../shared/drawing';

function blade(g: WorldComposition, p, angle, kind, length2) {
  g.save();
  g.translate(p[0], p[1]);
  g.rotate(angle);
  g.blade(kind, length2, 0.35, 0);
  g.restore();
}
const clamp2 = (u) => Math.max(0, Math.min(1, u));
const ease = (u) => ((u = clamp2(u)), u * u * (3 - 2 * u));
const pitch = 28.16 / ((49.65 * Math.sqrt(3)) / 2);
const blend = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const offset = ([x, y]: number[], dx, dy) => [x + dx, y + dy];
const keeper = ['sage', 'hunter', 'invoker'];
function jadeSlip(g: WorldComposition, [x, y]: number[], charged) {
  paintProp(g, charged ? 'seal' : 'tally', [x, y], 0.016, -0.24);
}
function etchedGround(g: WorldComposition, center2, charge, tear) {
  if (charge <= 0) return;
  g.save();
  g.globalAlpha *= 0.84 * charge;
  paintSprite(g, 'sealGate', center2, 0.255, 0, 0.255 * pitch);
  frame(g, 'combat-seal', center2, 0.31, 0.27, 1 - tear, 0, 0.16);
  frame(g, 'prop-cinder', offset(center2, 0.063, -0.015), 0.35, 0.116, tear);
  g.restore();
}
const ceil = Math.sqrt(1 - pitch2 * pitch2);
const TAU = Math.PI * 2;
const clamp3 = (x) => Math.max(0, Math.min(1, x));
const step = (n, a, b) => {
  const u = clamp3((n - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const offset2 = (a, x, y) => [a[0] + x, a[1] + y];
const mix = (a, b, u, arch = 0) => [
  a[0] + (b[0] - a[0]) * u,
  a[1] + (b[1] - a[1]) * u - arch * Math.sin(Math.PI * u),
];
const stops = {
  W: [-0.4, 0.015],
  E: [0.39, 0.028],
  N: [0.04, -0.32],
  S: [-0.025, 0.32],
  NW: [-0.32, -0.205],
  NE: [0.3, -0.195],
  SW: [-0.31, 0.19],
  SE: [0.3, 0.205],
  w: [-0.195, 0.035],
  e: [0.192, -0.012],
  n: [0, -0.19],
  s: [0.024, 0.19],
  nw: [-0.151, -0.114],
  ne: [0.152, -0.121],
  sw: [-0.148, 0.122],
  se: [0.156, 0.123],
  l: [-0.065, 0.032],
  r: [0.07, 0.015],
  a: [-0.04, -0.051],
  b: [0.041, 0.064],
  c: [0, 0],
  edge: [0.135, 9e-3],
};
const cream = '#ffdfa1';
const jade = '#80c7b3';
const ice = '#c5e9df';
function incident(cinema, blocking, travelProps) {
  return {
    stageActors: blocking,
    illustrate: cinema,
    terrainIllustration: cinema.terrain,
    travelProps,
  };
}
function onGround(s, mark3) {
  const p = s.project(...(typeof mark3 === 'string' ? stops[mark3] : mark3));
  const surface2 = s.site.surfaceLift,
    delta = surface2 ? surface2({ x: s.site.x, z: s.site.z }) - surface2({ x: p[0], z: p[1] }) : 0;
  return [p[0], p[1] * pitch2 - (s.site.altitude ?? 0) * ceil + delta];
}
function line(g: WorldComposition, points, colour, w = 2e-3) {
  ribbon(g, points, colour, w);
}
function oval(g: WorldComposition, p, rx, ry, col, stroke2?: string, _w = 13e-4) {
  mark(g, p, rx, ry, col);
}
function light(g: WorldComposition, p, r, rgb, intensity = 0.7) {
  glow(g, p, r, rgb, intensity);
}
function streak(g: WorldComposition, path, phase, colour, rgb, arch = 0.018) {
  if (phase <= 0 || phase >= 1) return;
  const src2 = path[0],
    dst = path[1],
    tip = mix(src2, dst, phase, arch);
  const tail = mix(src2, dst, Math.max(0, phase - 0.35), arch),
    mid = mix(src2, dst, Math.max(0, phase - 0.18), arch);
  line(g, [tail, mid, tip], colour, 24e-4);
  light(g, tip, 0.015, rgb, 0.76);
}
function sparks(g: WorldComposition, pos, u, colour, spread = 0.072) {
  burst(g, pos, u, colour, spread);
}
function jadeSlip2(g: WorldComposition, p, kind = 0) {
  paintProp(g, 'tally', p, 0.014, kind ? -0.26 : 0.27);
}
function jar(g: WorldComposition, p, crack = 0) {
  paintProp(g, 'jar', p, 0.019);
  if (crack > 0.05) light(g, p, 0.021, '245,165,121', 0.62 * crack);
}
function parcel(g: WorldComposition, p) {
  paintProp(g, 'parcel', p, 0.021, -0.14);
}
function body(s, i) {
  return offset2(s.foot(s.actors[i]), 0, -s.bodyHeight(s.actors[i]) * 0.48);
}
function fade(actor, show) {
  actor.alpha = show;
  if (show < 0.02) actor.sword = void 0;
}
function ring2(g: WorldComposition, p, r, n, colour) {
  ring(g, p, r, colour, clamp3(n));
}
function recoveredTally(g: WorldComposition, p, gold6) {
  jadeSlip2(g, p, 1);
  if (gold6 <= 6e-3) return;
  g.save();
  g.globalAlpha *= gold6;
  light(g, p, 0.018, '248,208,127', 0.49);
  line(
    g,
    [
      offset2(p, -26e-4, -4e-3),
      offset2(p, 8e-4, -1e-3),
      offset2(p, -4e-4, 2e-3),
      offset2(p, 3e-3, 5e-3),
    ],
    '#f7dbaa',
    13e-4,
  );
  g.restore();
}
function drawTally(g: WorldComposition, s) {
  const winner = s.variant === 1 ? 1 : 0,
    ancient = onGround(s, 'c'),
    start = s.hand(s.cast.scout),
    end2 = s.hand(s.actors[winner]);
  const placed = step(s.n, 0.32, 0.79),
    lifting = step(s.n, 4.53, 4.94);
  const stone2 = mix(mix(start, ancient, placed), end2, lifting);
  recoveredTally(g, stone2, step(s.n, 4.14, 4.72));
  const opened = step(s.n, 0.59, 1.13) * (1 - step(s.n, 4.46, 5.1));
  if (opened > 2e-3) {
    const apprentice = body(s, winner),
      spirit = body(s, 2);
    if (s.n < 2.08)
      for (let j = 0; j < 3; j++)
        streak(
          g,
          [ancient, spirit],
          step(s.n, 1.02 + j * 0.14, 1.48 + j * 0.14),
          ice,
          '150,230,209',
          0.035 + j * 7e-3,
        );
    for (let j = 0; j < 3; j++)
      streak(
        g,
        [spirit, apprentice],
        step(s.n, 4.1 + j * 0.13, 4.45 + j * 0.13),
        cream,
        '254,211,127',
        0.022 + j * 0.014,
      );
  }
  if (s.n > 4.2 && s.n < 5.25) {
    light(
      g,
      s.hand(s.actors[winner]),
      0.034,
      '250,216,139',
      0.8 * Math.sin(Math.PI * step(s.n, 4.2, 5.25)),
    );
  }
}
drawTally.terrain = (g, s) => {
  const ancient = onGround(s, 'c'),
    opened = step(s.n, 0.59, 1.13) * (1 - step(s.n, 4.46, 5.1));
  if (opened <= 2e-3) return;
  const seam = [
    [-0.071, 0.018],
    [-0.045, -0.015],
    [-0.015, 1e-3],
    [0.018, -0.023],
    [0.05, -0.015],
    [0.066, -0.039],
  ];
  line(
    g,
    seam.map(([x, y]) => offset2(ancient, x * opened, y * opened)),
    '#68685e',
    33e-4,
  );
  g.save();
  g.globalAlpha *= opened;
  line(
    g,
    seam.map(([x, y]) => offset2(ancient, x * opened, y * opened - 8e-4)),
    '#b1d9bc',
    15e-4,
  );
  g.restore();
  light(g, ancient, 0.046, '141,222,182', 0.46 * opened);
};
export const inheritanceSwordMemoryArt: WorldIllustration = incident(
  drawTally,
  (a, s) => {
    fade(a[2], 0.85 * step(s.n, 0.9, 1.53) * (1 - step(s.n, 4.15, 4.9)));
    a[2].sword = void 0;
  },
  (g, s) =>
    itemInHand(g, s, s.returning && s.variant === 1 ? 1 : 0, (h) =>
      recoveredTally(g, h, s.returning ? 1 : 0),
    ),
);
function beastVessel(g: WorldComposition, s) {
  const floor = onGround(s, 'c'),
    placed = step(s.n, 0.67, 0.95) * (1 - step(s.n, 5.03, 5.42));
  const hand = offset2(s.hand(s.actors[s.n < 3 ? 0 : 1]), 0, 9e-3),
    pot = mix(hand, offset2(floor, 0, -0.013 * propScale), placed);
  const crack = step(s.n, 0.5, 1.02) * (1 - step(s.n, 4.62, 5.05));
  jar(g, pot, crack);
  const lidSpot = onGround(s, s.variant === 1 ? 'ne' : 'sw');
  const lid = mix(
    mix(offset2(pot, 2e-3 * propScale, -0.013 * propScale), lidSpot, step(s.n, 0.68, 1.08), 0.073),
    offset2(pot, 2e-3 * propScale, -0.013 * propScale),
    step(s.n, 4.45, 4.89),
    0.032,
  );
  paintProp(g, 'lid', lid, 0.011, 0, 5e-3);
  const exits =
    s.variant === 0
      ? [
          [0.92, 1.5],
          [1.39, 1.97],
        ]
      : s.variant === 1
        ? [
            [0.83, 1.33],
            [2.08, 2.66],
          ]
        : [
            [1.03, 1.6],
            [1.18, 1.8],
          ];
  exits.forEach(([lo, hi], j) =>
    streak(g, [pot, body(s, 2 + j)], step(s.n, lo, hi), '#e6a576', '229,147,99', 0.033),
  );
  const returns =
    s.variant === 1
      ? [
          [3.04, 3.68],
          [4.12, 4.63],
        ]
      : s.variant === 0
        ? [
            [3.7, 4.24],
            [4.12, 4.61],
          ]
        : [
            [4.06, 4.51],
            [3.25, 3.91],
          ];
  returns.forEach(([lo, hi], j) => {
    const k = step(s.n, lo, hi);
    if (k > 0 && k < 1) {
      const target = body(s, 2 + j);
      ring2(g, target, 0.026, k, cream);
      streak(g, [target, pot], k, cream, '251,187,113', 0.025);
    }
  });
}
beastVessel.terrain = (g, s) => {
  const opening2 = step(s.n, 0.6, 1.13) * (1 - step(s.n, 4.51, 4.92));
  if (opening2 <= 5e-3) return;
  const p = onGround(s, 'c'),
    r = opening2 * (0.044 + 4e-3 * Math.sin(s.t * 3));
  paintSprite(g, 'sealGate', p, 2 * r, 0, 0.76 * r);
  ring2(g, p, r * 1.24, 1, '#ca9975');
  light(g, offset2(p, 0, -0.014), r, '211,123,89', opening2 * 0.44);
};
export const breachedBeastVesselArt: WorldIllustration = incident(
  beastVessel,
  (actors, s) => {
    const spans =
      s.variant === 0
        ? [
            [0.92, 1.51, 3.7, 4.24],
            [1.38, 1.94, 4.12, 4.61],
          ]
        : s.variant === 1
          ? [
              [0.84, 1.32, 3.04, 3.68],
              [2.08, 2.66, 4.12, 4.63],
            ]
          : [
              [1.02, 1.6, 4.06, 4.51],
              [1.18, 1.8, 3.25, 3.91],
            ];
    for (const [i, [start, full, close, end2]] of spans.entries()) {
      const actor = actors[2 + i],
        shown = step(s.n, start, full) * (1 - step(s.n, close, end2));
      fade(actor, shown);
      actor.sword = void 0;
      const [x, z] = s.project(0, 0);
      actor.x = x + (actor.x - x) * shown;
      actor.z = z + (actor.z - z) * shown;
      const lane = shown * step(s.n, 1.45, 2.05) * (1 - step(s.n, 3.77, 4.37));
      actor.z += ((i ? 0.054 : -0.052) * lane) / pitch2;
      actor.x += (i ? 0.026 : -0.022) * lane * (s.site.dx < 0 ? -1 : 1);
      actor.size = (i ? 0.9 : 1.07) * (0.67 + 0.33 * shown);
    }
  },
  (g, s) => itemInHand(g, s, s.returning ? 1 : 0, (h) => jar(g, offset2(h, 0, 9e-3))),
);
function banditLoot(g: WorldComposition, s) {
  const v = s.variant,
    owner = s.hand(s.cast.porter),
    guard = s.hand(s.cast.rider),
    bandit = s.hand(s.cast.hunter),
    accomplice = s.hand(s.cast.scout);
  const floor = onGround(s, v === 1 ? 'se' : 'l');
  const route2 =
    v === 0
      ? [
          [owner, 0],
          [bandit, 1.25],
          [floor, 2.22],
          [accomplice, 2.85],
          [guard, 4.42],
          [owner, 5.07],
        ]
      : v === 1
        ? [
            [owner, 0],
            [bandit, 1.32],
            [accomplice, 2.37],
            [floor, 3.15],
            [owner, 4.62],
          ]
        : [
            [owner, 0],
            [floor, 1.28],
            [guard, 2.25],
            [accomplice, 3.24],
            [guard, 4.45],
            [owner, 5.05],
          ];
  let p = route2[0][0];
  for (let i = 1; i < route2.length; i++) {
    const [to, at3] = route2[i];
    p = mix(p, to, step(s.n, at3 - 0.17, at3 + 0.08), to === floor ? 0.016 : 9e-3);
  }
  parcel(g, p);
  if (v === 1) sparks(g, p, step(s.n, 2.72, 3.1), cream, 0.1);
  if (v === 2 && s.n > 2.25 && s.n < 3.18) light(g, p, 0.026, '163,226,204', 0.42);
}
export const redSashAmbushArt: WorldIllustration = incident(
  banditLoot,
  (actors, s) => {
    if (s.variant !== 1) return;
    const retreat = step(s.n, 3.4, 3.82) * (1 - step(s.n, 4.73, 5.11));
    actors[1].z += (0.082 * retreat) / pitch2;
    actors[1].x -= 0.052 * retreat;
  },
  (g, s) => itemInHand(g, s, 1, (h) => parcel(g, h)),
);
const nodeMarks = ['w', 'ne', 'se'];
function core(g: WorldComposition, p, i) {
  paintProp(g, ['amber', 'jade', 'amethyst'][i], p, i === 0 ? 0.019 : 0.016);
}
function arrayChannels(g: WorldComposition, s) {
  if (s.n < 0.55 || s.n > 5.65) return;
  const marks3 = nodeMarks.map((m) => onGround(s, m)),
    broken = [1, 0, 2][s.variant];
  const reveal = step(s.n, 0.52, 1.42) * (1 - step(s.n, 4.92, 5.6));
  const fix = step(s.n, 3.44, 3.91),
    colours2 = [cream, ice, '#e1c9dd'];
  for (let i = 0; i < 3; i++) {
    const from = marks3[i],
      to = marks3[(i + 1) % 3],
      joint = mix(from, to, 0.55);
    const connected = i !== broken || fix > 0.96;
    g.save();
    g.globalAlpha *= reveal * 0.85;
    const end2 = connected ? to : mix(from, to, 0.43);
    line(g, [from, mix(from, end2, 0.27), end2], '#897e68', 33e-4);
    if (!connected) line(g, [mix(from, to, 0.64), to], '#897e68', 33e-4);
    if (s.n > 1.12) {
      const pulse2 = (s.t * 0.62 - i * 0.32 + 8) % 1;
      streak(g, [from, end2], pulse2, colours2[i], '222,212,155', 2e-3);
    }
    if (!connected && s.n > 1.7 && s.n < 3.5) {
      const wave = (s.t * 0.94) % 1;
      streak(
        g,
        [mix(from, to, 0.43), offset2(joint, 0.037, -0.042)],
        wave,
        '#d9906d',
        '239,154,103',
        0.014,
      );
    }
    g.restore();
  }
}
function brokenArray(g: WorldComposition, s) {
  const marks3 = nodeMarks.map((m) => onGround(s, m)),
    center2 = onGround(s, 'c'),
    broken = [1, 0, 2][s.variant];
  const set = [0.28, 0.56, 0.88].map(
    (at3, i) => step(s.n, at3, at3 + 0.32) * (1 - step(s.n, 4.94 + i * 0.06, 5.65 + i * 0.08)),
  );
  marks3.forEach((p, i) => core(g, mix(s.hand(s.actors[i]), p, set[i], 0.014), i));
  const shelter = s.n > 3.82 ? step(s.n, 3.82, 4.13) * (1 - step(s.n, 4.61, 5.1)) : 0;
  if (shelter > 5e-3) {
    const r = 0.105 * shelter;
    g.save();
    g.globalAlpha *= shelter;
    frame(g, 'prop-ward', offset2(center2, 0, -r * 0.56), 0.43, r * 2.81, 0.8, 0, r * 1.62);
    g.restore();
  }
  const first = step(s.n, 1.9, 2.12),
    second = step(s.n, 4.1, 4.27),
    sky5 = offset2(center2, 0.14, -0.23);
  streak(g, [sky5, body(s, broken)], first, cream, '252,229,163', -0.012);
  streak(g, [sky5, offset2(center2, 0.026, -0.078)], second, cream, '252,229,163', -0.012);
  sparks(g, body(s, broken), step(s.n, 2.08, 2.36), '#edbd8c');
  sparks(g, offset2(center2, 0.026, -0.078), step(s.n, 4.23, 4.58), ice, 0.126);
}
brokenArray.terrain = arrayChannels;
export const brokenThreePartArrayArt: WorldIllustration = incident(brokenArray, void 0, (g, s) =>
  [0, 1, 2].forEach((i) => itemInHand(g, s, i, (h) => core(g, h, i))),
);
function itemInHand(g: WorldComposition, s, i, draw) {
  const actor = s.actors[i];
  if (!actor || (actor.alpha ?? 1) < 0.01) return;
  g.save();
  g.globalAlpha *= actor.alpha ?? 1;
  draw(s.hand(s.actors[i]), actor);
  g.restore();
}
function flight(n, stones) {
  let from = stones[0][1];
  for (let i = 1; i < stones.length; i++) {
    const [end2, to, arc2 = 0] = stones[i],
      start = stones[i - 1][0];
    if (n <= end2) {
      const k = step(n, start, end2),
        held3 = to === from;
      return {
        p: mix(from, to, k, arc2),
        angle: Math.atan2(
          to[1] - from[1] - Math.PI * arc2 * Math.cos(Math.PI * k),
          to[0] - from[0],
        ),
        k,
        held: held3 ? to : void 0,
      };
    }
    from = to;
  }
  return { p: from, angle: 0, k: 1 };
}
function flyingBlade(g: WorldComposition, p, angle, kind = 'jade', length2 = 0.067) {
  blade(g, p, angle, kind, length2 * propScale);
}
function carryBlade(g: WorldComposition, s, i) {
  itemInHand(g, s, i, (h, a) => flyingBlade(g, h, a.vx < 0 ? -2.7 : -0.44));
}
function bladeChoice(g: WorldComposition, s) {
  const { n, variant: v } = s,
    a = s.hand(s.cast.rider),
    b = s.hand(s.cast.porter),
    c = s.hand(s.cast.hunter),
    east = onGround(s, 'e'),
    west = onGround(s, 'w');
  const high = offset2(onGround(s, 'n'), 0, -0.11),
    floor = onGround(s, 'c');
  const itinerary = [
    [
      [0, a],
      [0.82, a],
      [1.2, high, 0.026],
      [1.56, b, 0.032],
      [2.05, b],
      [2.4, body(s, 2), 0.026],
      [2.8, offset2(east, 0.025, -0.082), 0.014],
      [3.1, b, 0.035],
      [3.55, b],
      [3.84, offset2(west, 0, -0.09), 0.085],
      [4.15, body(s, 2), 0.025],
      [4.52, b, 0.045],
      [6, b],
    ],
    [
      [0, a],
      [0.8, a],
      [1.15, c, 0.038],
      [1.62, c],
      [1.99, high, 0.07],
      [2.37, a, 0.053],
      [2.85, a],
      [3.17, body(s, 2), 0.017],
      [3.52, offset2(west, 0, -0.047), 0.035],
      [3.85, a, 0.07],
      [4.18, body(s, 2), 0.022],
      [4.59, a, 0.05],
      [6, a],
    ],
    [
      [0, a],
      [0.78, a],
      [1.09, floor, 7e-3],
      [1.46, c, 0.025],
      [1.92, c],
      [2.24, offset2(east, 0, -0.091), 0.055],
      [2.65, body(s, 0), 0.05],
      [3.04, b, 0.052],
      [3.48, b],
      [3.79, high, 0.045],
      [4.14, body(s, 2), 0.024],
      [4.49, b, 0.041],
      [6, b],
    ],
  ][v];
  const blade3 = flight(n, itinerary),
    endOwner = v === 1 ? 0 : 1;
  const grip = [a, b, c].indexOf(blade3.held);
  const owner = grip >= 0 ? grip : n < 0.78 ? 0 : n > 4.59 ? endOwner : null;
  const angle = owner === null ? blade3.angle : s.actors[owner].vx < 0 ? -2.7 : -0.44;
  if (owner === null && blade3.k > 0.04 && blade3.k < 0.96) {
    const trail = offset2(blade3.p, -Math.cos(angle) * 0.043, -Math.sin(angle) * 0.043);
    line(g, [trail, mix(trail, blade3.p, 0.52), blade3.p], 'rgba(179,224,203,.65)', 3e-3);
    light(g, blade3.p, 0.019, '139,207,182', 0.42);
  }
  flyingBlade(g, blade3.p, angle);
}
export const swordThatRefusedArt: WorldIllustration = incident(bladeChoice, void 0, (g, s) =>
  carryBlade(g, s, s.returning && s.variant !== 1 ? 1 : 0),
);
function inkBrush(g: WorldComposition, p, dir) {
  g.save();
  g.translate(p[0], p[1]);
  g.scale(-dir, 1);
  paintProp(g, 'brush', [0, 0], 0.025);
  g.restore();
}
function brushPaper(g: WorldComposition, page, ink5) {
  paintProp(g, 'paper', page, 0.028);
  if (ink5 > 5e-3) {
    g.save();
    g.globalAlpha *= ink5;
    paintProp(g, 'seal', page, 0.011);
    g.restore();
  }
}
function inkStory(g: WorldComposition, s) {
  const n = s.n,
    desk = onGround(s, 'c'),
    page = mix(s.hand(s.cast.calligrapher), desk, step(n, 0.16, 0.66) * (1 - step(n, 4.94, 5.5)));
  const brush2 = s.hand(s.cast.calligrapher),
    dx = s.cast.calligrapher.vx < 0 ? -1 : 1;
  inkBrush(g, brush2, dx);
  const awake = step(n, 0.79, 1.42) * (1 - step(n, 4.18, 4.72));
  brushPaper(g, page, 1 - awake);
  const beast = body(s, 2);
  if (n > 1 && n < 4.42) {
    const paw = s.foot(s.cast.beast),
      sign = s.cast.beast.vx < 0 ? -1 : 1;
    for (let i = 0; i < 4; i++) {
      const phase = (s.t * 1.2 + i * 0.24) % 1,
        p = offset2(paw, -sign * (8e-3 + i * 0.014), 2e-3 + i * 4e-4);
      shadow(g, p, 0.018 - 7e-3 * phase, 8e-3, (1 - phase) * 0.85);
    }
  }
  const sweep = step(n, 3.62, 4.25);
  if (sweep > 0 && n < 4.6) {
    const tip = offset2(brush2, dx * 8e-3, 0.011);
    g.save();
    g.globalAlpha *= 1 - step(n, 4.22, 4.62);
    const curl = mix(tip, beast, sweep, 0.033);
    line(g, [tip, mix(tip, curl, 0.32, 0.013), curl], '#605567', 29e-4);
    ring2(g, s.foot(s.cast.beast), 0.049, sweep, '#9d8895');
    g.restore();
  }
  streak(g, [beast, page], step(n, 4.18, 4.7), '#95869a', '166,152,186', 0.036);
}
export const bestialBrushstrokeArt: WorldIllustration = incident(
  inkStory,
  (a, s) => {
    const show = step(s.n, 0.88, 1.44) * (1 - step(s.n, 4.08, 4.72));
    fade(a[2], 0.83 * show);
    const [x, z] = s.project(0, 0);
    a[2].x = x + (a[2].x - x) * show;
    a[2].z = z + (a[2].z - z) * show;
    a[2].size = 0.68 + 0.35 * show;
    a[2].sword = void 0;
  },
  (g, s) =>
    itemInHand(g, s, 0, (h, a) => {
      brushPaper(g, h, 1);
      inkBrush(g, h, a.vx < 0 ? -1 : 1);
    }),
);
function tribulation(g: WorldComposition, s) {
  const { n, t, variant: v } = s,
    apprentice = body(s, 0),
    rod = s.hand(s.cast.rider),
    rescue3 = s.hand(s.cast.sage);
  const forks = [onGround(s, 'nw'), onGround(s, 'se')],
    peaks = [1.23, 2.59, 4.18];
  const paths =
    v === 0
      ? [apprentice, rod, apprentice]
      : v === 1
        ? [rod, apprentice, forks[0]]
        : [apprentice, forks[1], rescue3];
  for (let i = 0; i < 3; i++) {
    const k = peaks[i],
      d = paths[i],
      warn = step(n, k - 0.5, k - 0.1) * (1 - step(n, k + 0.04, k + 0.16));
    light(g, offset2(d, 0, -0.084), 0.048, '170,190,239', warn * 0.61);
    const front = step(n, k - 0.085, k + 0.028),
      fade2 = 1 - step(n, k + 0.035, k + 0.16);
    if (front > 1e-3 && fade2 > 1e-3) {
      const sign = (i % 2 ? 1 : -1) * (s.site.dx < 0 ? -1 : 1),
        sky5 = offset2(d, sign * (0.041 + i * 0.022), -0.244 - i * 0.017);
      const points = [
        sky5,
        mix(sky5, d, 0.21),
        offset2(mix(sky5, d, 0.34), sign * 0.027, -9e-3),
        offset2(mix(sky5, d, 0.52), -sign * 0.017, 1e-3),
        offset2(mix(sky5, d, 0.63), sign * 0.014, -6e-3),
        d,
      ];
      const trace: number[][] = [];
      for (let j = 0; j < points.length - 1; j++) {
        const q = clamp3(front * (points.length - 1) - j);
        if (q <= 0) break;
        trace.push(points[j], mix(points[j], points[j + 1], q));
      }
      if (trace.length > 1) {
        g.save();
        g.globalAlpha *= fade2;
        line(g, trace, 'rgba(137,147,204,.45)', 9e-3);
        line(g, trace, '#e7e5fc', 26e-4);
        g.restore();
      }
    }
    sparks(g, d, step(n, k + 0.015, k + 0.28), i === 2 ? cream : ice, 0.075 + i * 0.013);
  }
  const gate2 = step(n, 2.9, 3.55) * (1 - step(n, 4.43, 4.94));
  if (gate2 > 0.01) {
    const center2 = onGround(s, 'c');
    ring2(g, center2, 0.055, gate2, ice);
    for (const src2 of [rod, rescue3]) {
      streak(g, [src2, apprentice], (t * 0.75) % 1, jade, '154,221,201', 0.025);
    }
  }
  if (s.n > 4.35)
    streak(
      g,
      [apprentice, offset2(apprentice, v === 1 ? 0.1 : -0.11, -0.22)],
      step(n, 4.42, 4.83),
      cream,
      '245,213,142',
      -0.011,
    );
  itemInHand(g, s, 1, (p, a) => flyingBlade(g, p, a.vx < 0 ? -2.45 : -0.72, 'starflash', 0.055));
}
export const threeStrokesOfThunderArt: WorldIllustration = incident(tribulation, void 0, (g, s) =>
  itemInHand(g, s, 1, (p, a) => flyingBlade(g, p, a.vx < 0 ? -2.45 : -0.72, 'starflash', 0.055)),
);
function mirrorDisc(g: WorldComposition, p, size, open, reflection = 0) {
  g.save();
  g.translate(p[0], p[1]);
  g.rotate(-0.12);
  const h = size * propScale * 1.86,
    w = h * 0.76;
  paintSprite(g, 'mirror', [0, 0], w, 0, h);
  if (open > 0.35) {
    g.save();
    g.globalAlpha *= (open - 0.35) * 0.95;
    g.translate(w * reflection * 0.055, 0);
    g.scale(-1, 1);
    g.reflection(w * 0.46, h * 0.49);
    g.restore();
  }
  if (open > 0) light(g, [0, 0], w * 0.62, '183,230,218', open * 0.32);
  g.restore();
}
function gateways(g: WorldComposition, s) {
  const n = s.n,
    v = s.variant,
    points = ['w', 'e'].map((mark3, i) => {
      const floor = onGround(s, mark3),
        opening2 =
          step(n, 0.43 + i * 0.14, 1 + i * 0.14) * (1 - step(n, 4.73 + i * 0.065, 5.37 + i * 0.08));
      const grip = s.hand(s.actors[i]);
      const p = mix(grip, offset2(floor, 0, -0.025), opening2);
      const reflected =
        clamp3(0.5 + (s.hand(s.cast.scout)[0] - onGround(s, 'c')[0]) / 0.33) * 2 - 1;
      mirrorDisc(g, p, 9e-3 + opening2 * 0.033, opening2, reflected * (i ? -1 : 1));
      return p;
    });
  const transits =
    v === 0
      ? [
          [1.25, 1.66],
          [2.45, 2.85],
          [3.43, 3.93],
        ]
      : v === 1
        ? [
            [1.43, 1.86],
            [2.29, 2.7],
            [3.78, 4.18],
          ]
        : [
            [1.27, 1.67],
            [2.61, 2.98],
            [3.64, 4.04],
          ];
  transits.forEach(([a, b], i) => {
    const prog = step(n, a, b);
    streak(g, [points[i % 2], points[1 - (i % 2)]], prog, '#c7e7cf', '158,212,197', 0.046);
  });
  if (n > 4 && n < 4.78) {
    const m = points[v === 2 ? 0 : 1];
    sparks(g, m, step(n, 4.18, 4.57), '#bfdbd4', 0.067);
  }
}
export const twinMirrorEscapeArt: WorldIllustration = incident(
  gateways,
  (a, s) => {
    const start = s.variant === 1 ? 1.42 : 1.18,
      show = step(s.n, start, start + 0.32) * (1 - step(s.n, 4.09, 4.59));
    a[2].look = a[1].look;
    a[2].alpha = 0.73 * show;
    a[2].sword = void 0;
    const [x, z] = s.project(...stops[s.variant === 2 ? 'w' : 'e']);
    a[2].x = x + (a[2].x - x) * show;
    a[2].z = z + (a[2].z - z) * show;
  },
  (g, s) => [0, 1].forEach((i) => itemInHand(g, s, i, (h) => mirrorDisc(g, h, 9e-3, 0))),
);
function spiritPill(g: WorldComposition, p, live = true) {
  paintProp(g, live ? 'pill' : 'coolPill', p, 0.012);
  if (live) light(g, p, 0.016, '255,190,91', 0.47);
}
function elixir(g: WorldComposition, s) {
  const n = s.n,
    v = s.variant,
    ground = onGround(s, 'c'),
    burn = step(n, 0.28, 0.72) * (1 - step(n, 1.55, 1.98));
  const set = step(n, 0.25, 0.78) * (1 - step(n, 5.03, 5.62)),
    pot = mix(
      offset2(s.hand(s.cast.forgemaster), 0, 9e-3),
      offset2(ground, 0, -0.014 * propScale),
      set,
    );
  paintProp(g, 'cauldron', pot, 0.03);
  if (burn > 0.01) {
    light(g, offset2(pot, 0, 4e-3), 0.026, '231,130,65', burn * 0.84);
    for (let i = 0; i < 4; i++) {
      const h = (s.t * 0.91 + i * 0.27) % 1;
      const p = offset2(pot, Math.sin(h * 4 + i) * 6e-3, -0.014 - h * 0.027);
      g.save();
      g.globalAlpha *= (1 - h) * burn * 0.61;
      paintSprite(g, 'smoke', p, 0.011 + h * 0.021, 0, 9e-3 + h * 0.019);
      g.restore();
    }
  }
  const cap = offset2(pot, 0, -0.01 * propScale),
    done = step(n, 4.2, 4.66);
  const lay = v === 0 ? onGround(s, 'ne') : v === 1 ? onGround(s, 'w') : onGround(s, 'se');
  const lid = mix(mix(cap, lay, step(n, 1.11, 1.67), 0.094), cap, step(n, 4.46, 4.95), 0.026);
  paintProp(g, 'lid', lid, 0.02, 0, 8e-3);
  if (n < 1.15) return;
  const a = s.hand(s.cast.forgemaster),
    b = s.hand(s.cast.rider),
    c = s.hand(s.cast.scribe),
    high = offset2(onGround(s, 'n'), 0, -0.12),
    right = offset2(onGround(s, 'e'), 0, -0.084);
  const who = v === 1 ? 1 : 2;
  const route2 = [
    [
      [0, cap],
      [1.14, cap],
      [1.64, high, 0.07],
      [2.12, right, 0.028],
      [2.56, b, 0.032],
      [3.03, offset2(onGround(s, 's'), 0, -0.042), 0.081],
      [3.54, a, 0.08],
      [3.9, high, 0.064],
      [4.43, c, 0.046],
      [6, c],
    ],
    [
      [0, cap],
      [1.15, cap],
      [1.58, right, 0.076],
      [2.17, high, 0.036],
      [2.58, c, 0.054],
      [3, lay, 0.036],
      [3.43, high, 0.12],
      [3.85, right, 0.03],
      [4.4, b, 0.055],
      [6, b],
    ],
    [
      [0, cap],
      [1.18, cap],
      [1.7, high, 0.075],
      [2.15, b, 0.052],
      [2.64, right, 0.08],
      [3, c, 0.021],
      [3.45, high, 0.053],
      [4, offset2(onGround(s, 'w'), 0, -0.066), 0.036],
      [4.42, c, 0.056],
      [6, c],
    ],
  ][v];
  const pill2 = flight(n, route2).p;
  if (done < 0.97) spiritPill(g, pill2);
  if (n > 1.42 && n < 3.51) {
    for (let i = 0; i < 2; i++) {
      const q = step(n, 1.4, 2.38),
        lose = step(n, 2.65 + i * 0.24, 3.08 + i * 0.26),
        sides = [onGround(s, 'sw'), onGround(s, 'ne')];
      const falsePill = mix(pill2, sides[i], q, 0.07 * (i ? 1 : -1));
      if (lose < 1) {
        g.save();
        g.globalAlpha *= 1 - lose;
        spiritPill(g, falsePill, false);
        g.restore();
      }
      sparks(g, falsePill, lose, '#c3ac7e', 0.029);
    }
  }
  if (n > 3.45) {
    const vial = offset2(s.hand(s.actors[who]), 0, 4e-3);
    g.save();
    g.globalAlpha *= step(n, 3.45, 3.75);
    paintProp(g, 'vial', vial, 0.016);
    g.restore();
    light(g, vial, 0.018, '234,179,97', done * 0.6);
  }
}
export const elixirLeavesTheFurnaceArt: WorldIllustration = incident(elixir, void 0, (g, s) => {
  itemInHand(g, s, 0, (p) => paintProp(g, 'cauldron', offset2(p, 0, 9e-3), 0.03));
  if (s.returning)
    itemInHand(g, s, s.variant === 1 ? 1 : 2, (p) => {
      const jarAt = offset2(p, 0, 4e-3);
      paintProp(g, 'vial', jarAt, 0.016);
      light(g, jarAt, 0.018, '234,179,97', 0.6);
    });
});
function waterRibbon(g: WorldComposition, points, pulse2, thickness, time) {
  ribbon(g, points, '#a1d2e8', thickness * pulse2, time);
}
function gourd(g: WorldComposition, p, _open = false) {
  paintProp(g, 'gourd', p, 0.017, -0.36);
}
function flood(g: WorldComposition, s) {
  const v = s.variant,
    n = s.n,
    carrier = s.hand(s.cast.porter),
    mage = s.hand(s.cast.invoker),
    pool = onGround(s, v === 1 ? 's' : 'c');
  const bottle2 = offset2(carrier, 2e-3, 4e-3),
    neck = offset2(bottle2, 0, -0.01 * propScale);
  const power = step(n, 0.65, 1.62) * (1 - step(n, 4.18, 4.95));
  gourd(g, bottle2, power > 0.24);
  const cork = mix(
    mix(neck, onGround(s, 'r'), step(n, 0.7, 1), 0.063),
    neck,
    step(n, 4.65, 5.03),
    0.026,
  );
  paintProp(g, 'lid', cork, 7e-3, 0, 5e-3);
  if (power <= 4e-3) return;
  const back = step(n, 3.52, 4.41),
    churn = step(n, 1.2, 2.3) * (1 - step(n, 3.6, 4.4)),
    pts: number[][] = [];
  for (let i = 0; i < 19; i++) {
    const t = i / 18,
      arch = 0.015 + churn * 0.025;
    const c = mix(neck, pool, t, arch);
    c[0] += 3e-3 * Math.sin(TAU * t + s.t * 2.3) * Math.sin(Math.PI * t);
    pts.push(c);
  }
  waterRibbon(g, pts, power, 43e-4 + churn * 22e-4, s.t);
  for (let i = 0; i < 2; i++) {
    const forward = (s.t * 0.69 + i * 0.5) % 1,
      reverse = 1 - forward;
    for (const [phase, amount] of [
      [forward, 1 - back],
      [reverse, back],
    ]) {
      if (amount < 0.02) continue;
      const j = Math.floor(phase * 18),
        mark3 = mix(pts[j], pts[j + 1], phase * 18 - j);
      g.save();
      g.globalAlpha *= amount * power * Math.sin(phase * Math.PI);
      oval(g, mark3, 35e-4, 14e-4, '#c9e3d9');
      g.restore();
    }
  }
  if (n > 2.68 && n < 3.95) {
    const pull = step(n, 2.68, 3.04) * (1 - step(n, 3.56, 3.95));
    light(g, mage, 0.026, '170,224,206', pull * 0.61);
    streak(g, [mage, body(s, 2)], (s.t * 0.72) % 1, ice, '171,222,209', 0.032);
  }
}
flood.terrain = (g, s) => {
  const power = step(s.n, 0.65, 1.62) * (1 - step(s.n, 4.18, 4.95));
  if (power <= 4e-3) return;
  const q = onGround(s, s.variant === 1 ? 's' : 'c'),
    r = 0.097 * power;
  g.save();
  g.globalAlpha *= power;
  paintSprite(g, 'openPool', q, 2 * r, 0, 0.76 * r);
  ripple(g, q, r * (0.9 + 0.36 * ((s.t * 0.57) % 1)), 1 - ((s.t * 0.57) % 1));
  g.restore();
};
export const gourdFullOfRiverArt: WorldIllustration = incident(
  flood,
  (a, s) => {
    const show = step(s.n, 1.01, 1.7) * (1 - step(s.n, 4.1, 4.84));
    fade(a[2], 0.82 * show);
    a[2].sword = void 0;
    const q = s.project(...stops[s.variant === 1 ? 's' : 'c']);
    a[2].x = q[0] + (a[2].x - q[0]) * show;
    a[2].z = q[1] + (a[2].z - q[1]) * show;
  },
  (g, s) => itemInHand(g, s, 0, (p) => gourd(g, offset2(p, 2e-3, 4e-3))),
);
export const rivalsAtTheBuriedSwordSealArt: WorldIllustration = {
  stageActors(actors, { beat, u, variant }) {
    const p = beat + u;
    if (p > 3.65 && p < 4.14) {
      const a = actors[variant === 0 ? 0 : 1];
      a.action = 'down';
      a.combatPose = 'hit';
      a.combatLean = 0;
      a.speed = 0;
      a.gait = 'idle';
    }
  },
  terrainIllustration(g, { beat, u, project }) {
    const p = beat + u,
      step3 = (a, b) => ease((p - a) / (b - a));
    const base2 = project(0, 0),
      ground = [base2[0], base2[1] * pitch];
    const broken = step3(3.16, 3.7) * (1 - step3(8.6, 9.66));
    const charge = step3(1.36, 2.92) * (1 - step3(9.37, 10.06));
    etchedGround(g, ground, charge, broken);
  },
  illustrate(g, { beat, u, project, hand, cast, variant }) {
    const p = beat + u,
      step3 = (a, b) => ease((p - a) / (b - a));
    const base2 = project(0, 0),
      ground = [base2[0], base2[1] * pitch];
    const charge = step3(1.36, 2.92) * (1 - step3(9.37, 10.06));
    const drop = step3(3.13, 3.85);
    let jewel = blend(
      offset(ground, 0, -0.04 * step3(2.15, 3.06)),
      offset(ground, 0.028, -5e-3),
      drop,
    );
    const claimed = step3(8.95, 9.81);
    jewel = blend(jewel, hand(cast[keeper[variant]]), claimed);
    if (p > 2.15) {
      g.save();
      if (p < 3.07) {
        g.globalAlpha *= step3(2.15, 2.43);
        jewel[1] += 0.011 * (1 - step3(2.15, 2.43));
      }
      jadeSlip(g, jewel, charge > 0.5);
      g.restore();
    }
  },
  travelProps(g, { cast, hand, variant, returning }) {
    const who = keeper[variant];
    if (returning && cast[who].alpha) jadeSlip(g, hand(cast[who]), false);
  },
};
