import type {
  WorldSceneCell,
  WorldScenePlane,
  WorldScenePoint,
  WorldSceneSite,
} from '../../../../../types/worldSceneSite';
import type {
  WorldAnchor,
  WorldComposition,
  WorldIllustration,
  WorldPose,
  WorldShot,
} from '../../../../../types/worldSceneIllustration';
import type { WorldAttachmentPath } from '../../../../../types/worldSceneChoreography';

/** Prepared sites carry only the landmarks produced by their own placement pass. */
interface Stage extends WorldScenePlane {
  root?: WorldScenePoint;
  source?: WorldScenePoint;
  mouth?: WorldScenePoint;
  focus?: WorldScenePoint;
  rim?: (back: number, along?: number) => WorldScenePoint;
  lip?: ReturnType<NonNullable<WorldSceneSite['fateRim']>>;
  wetCentre?: number;
  other?: WorldSceneCell;
}
type StagedShot = WorldShot & { site: Stage };
export function landmark<Key extends keyof Stage>(site: Stage, key: Key): NonNullable<Stage[Key]> {
  const value = site[key];
  if (value == null) throw Error('Missing prepared scene landmark ' + key);
  return value;
}

type Span = [start: number, end: number];
type EffectCue = [
  name: string,
  start: number,
  end: number,
  source: string,
  target: string,
  colour: string,
  amount?: number,
];
interface Visibility {
  appear?: Span;
  disappear?: Span;
  consumedByTake?: (Span | null)[];
}
type Moment = StagedShot & { v: number; p: (key: string) => WorldScenePoint };
type Painting = (g: WorldComposition, s: Moment) => void;
type Direct = (s: Moment) => void;
type Travel = (
  g: WorldComposition,
  s: WorldShot & {
    v: number;
    returning: boolean;
    held(index: number, paint: (p: WorldScenePoint) => void): void;
  },
) => void;
interface Script {
  items?: ReturnType<typeof item>[];
  effects?: EffectCue[] | ((variant: number) => EffectCue[]);
  finish?: Painting;
  actors?: Direct;
  extra?: WorldIllustration;
}
type Frame = ReturnType<typeof snapshot>;
type Illustration = (g: WorldComposition, s: Frame) => void;
interface Story {
  draw: Illustration;
  terrain?: Illustration;
  stage?: (actors: WorldPose[], shot: Frame) => void;
  gear?: WorldIllustration['travelProps'];
  prepareSite?: WorldIllustration['prepareSite'];
  acceptSite?: WorldIllustration['acceptSite'];
}
interface PropMovement {
  angle?: number;
  spin?: number;
  turn?: Span;
  show?: number;
  hide?: number;
}
type Carrier = number | null | (number | null)[];
interface Sequence {
  place: string;
  props?: ReturnType<typeof prop>[];
  stage?: Story['stage'];
  fx?: (g: WorldComposition, s: Frame, marks: Record<string, WorldScenePoint>) => void;
}

const propScale = 2.5;
function paintSprite(
  g: WorldComposition,
  key2: string,
  [x, y]: readonly number[],
  width: number,
  angle = 0,
  height = 0,
) {
  if (width <= 0) return;
  g.sprite(key2, x, y, width, angle, height);
}
function paintProp(
  g: WorldComposition,
  key2: string,
  p: number[],
  width: number,
  angle = 0,
  height = 0,
) {
  paintSprite(g, key2, p, width * propScale, angle, height * propScale);
}
const clamp = (n) => Math.max(0, Math.min(n, 1));
function frame(
  g: WorldComposition,
  name: string,
  p: number[],
  time: number,
  width: number,
  alpha = 1,
  angle = 0,
  height = width,
) {
  if (alpha < 3e-3 || width <= 0 || height <= 0) return;
  g.save();
  g.translate(p[0], p[1]);
  if (angle) g.rotate(angle);
  g.globalAlpha *= clamp(alpha);
  g.effect(name, clamp(time), 0, 0, width, height);
  g.restore();
}
const colours = new Map();
function palette(colour) {
  const known = colours.get(colour);
  if (known) return known;
  const [r, g, b] = colour.startsWith('#')
    ? [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16))
    : colour
        .replace(/rgba?\(|\)/g, '')
        .split(',')
        .map(Number);
  const family =
    Math.max(r, g, b) < 128
      ? 'ink'
      : r > g + 34 && r > b + 60
        ? 'fire'
        : r > b + 21
          ? 'sun'
          : b > g + 14
            ? 'void'
            : g > b + 7
              ? 'jade'
              : 'ice';
  if (!colour.startsWith('rgba')) colours.set(colour, family);
  return family;
}
function opacity(colour) {
  if (colour.startsWith('rgba(')) return Number(colour.slice(colour.lastIndexOf(',') + 1, -1));
  return colour.length === 9 && colour[0] === '#' ? parseInt(colour.slice(7), 16) / 255 : 1;
}
const lights = {
  fire: 'prop-cinder',
  ice: 'prop-storm',
  ink: 'prop-collapse',
  void: 'prop-collapse',
  jade: 'combat-seal',
  sun: 'combat-gold',
};
const beams = {
  fire: 'prop-hotStream',
  sun: 'prop-goldStream',
  jade: 'prop-jadeStream',
  ink: 'prop-inkStream',
  void: 'prop-spiritStream',
  ice: 'prop-coldStream',
};
function glow(g: WorldComposition, p: number[], r: number, colour: string, power = 0.7, flat = 1) {
  frame(g, lights[palette(colour)], p, 0.27, r * 2.6, power * opacity(colour), 0, r * 2.6 * flat);
}
function burst(g: WorldComposition, p: number[], u: number, colour: string, r = 0.05) {
  if (u <= 0 || u >= 1) return;
  frame(g, lights[palette(colour)], p, u, r * 2.65, Math.min(1, u * 12, (1 - u) * 7));
}
function ribbon(
  g: WorldComposition,
  points: number[][],
  colour = '#d6b883',
  w = 2e-3,
  phase = 0.25,
) {
  if (points.length < 2 || w <= 0) return;
  const sheet = beams[palette(colour)];
  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; ++i) {
    const [x, y] = points[i - 1];
    const distance = Math.hypot(points[i][0] - x, points[i][1] - y);
    lengths.push(distance);
    total += distance;
  }
  if (total < 1e-4) return;
  const h = Math.min(w * 5.5, total * 0.66);
  const start = 0.07;
  const stretch = 0.86 / total;
  const alpha = opacity(colour);
  let along = 0;
  for (let i = 0; i < lengths.length; ++i) {
    const distance = lengths[i];
    if (distance > 1e-5) {
      const [x, y] = points[i];
      const [x2, y2] = points[i + 1];
      g.save();
      g.globalAlpha *= alpha;
      g.translate(x, y);
      g.rotate(Math.atan2(y2 - y, x2 - x));
      const width = distance + Math.min(6e-4, distance * 0.06);
      g.effect(
        sheet,
        phase % 1,
        width / 2,
        0,
        width,
        h,
        start + along * stretch,
        distance * stretch,
      );
      g.restore();
    }
    along += distance;
  }
}
function cord(
  g: WorldComposition,
  a: number[],
  b: number[],
  c: number[],
  d: number[],
  colour: string,
  w: number,
) {
  const at3 = (t) =>
    a.map(
      (v, i) =>
        (1 - t) ** 3 * v + 3 * t * (1 - t) ** 2 * b[i] + 3 * t * t * (1 - t) * c[i] + t ** 3 * d[i],
    );
  ribbon(g, [a, at3(0.2), at3(0.4), at3(0.6), at3(0.8), d], colour, w);
}
function ripple(g: WorldComposition, p: number[], r: number, u = 1, flat = 0.38) {
  if (u <= 0 || r <= 0) return;
  g.save();
  g.translate(p[0], p[1]);
  g.scale(1, flat);
  for (const side of [-1, 1]) {
    frame(
      g,
      'prop-stepWind',
      [side * r * 0.51, 0],
      0.45,
      r * 2,
      u * 0.73,
      side < 0 ? Math.PI : 0,
      r * 2.6,
    );
  }
  g.restore();
}
function ring(g: WorldComposition, p: number[], r: number, colour: string, alpha = 1, gap = 0) {
  if (alpha <= 0 || r <= 0) return;
  frame(g, 'prop-ward', p, 0.45, r * 2.6, alpha, 0, r * 1.03);
  frame(g, lights[palette(colour)], p, 0.28, r * 2.3, alpha * 0.65 * (1 - clamp(gap)), 0, r * 0.95);
}
function mark(g: WorldComposition, p: number[], x: number, y: number, fill: string | null) {
  if (x <= 0 || y <= 0) return;
  if (!fill) return ripple(g, p, x, 1, y / x);
  frame(g, lights[palette(fill)], p, 0.1, x * 6, opacity(fill), 0, y * 6);
}
function shadow(g: WorldComposition, p: number[], w: number, h: number, alpha: number) {
  g.save();
  g.globalAlpha *= clamp(alpha);
  paintSprite(g, 'shadow', p, w, 0, h);
  g.restore();
}
function gate(g: WorldComposition, p: number[], open: number, time: number) {
  if (open <= 5e-3) return;
  const c = [p[0], p[1] - 0.051 * open];
  paintSprite(g, 'sealGate', c, 0.077 * open, 0, 0.11 * open);
  frame(g, 'prop-support', c, 0.4 + 0.15 * Math.sin(time * 3), 0.108 * open, 0.67, 0, 0.145 * open);
}
const pitch2 = 28.16 / ((49.65 * Math.sqrt(3)) / 2);
const SQRT3 = Math.sqrt(3);
const center = ({ q, r }) => [1.5 * q, SQRT3 * (r + q / 2)];
function fromPlane(x, z) {
  const q = x / 1.5,
    r = z / SQRT3 - q / 2,
    s = -q - r;
  let i = Math.round(q),
    j = Math.round(r);
  const k = Math.round(s),
    a = Math.abs(i - q),
    b = Math.abs(j - r),
    c = Math.abs(k - s);
  if (a > b && a > c) i = -j - k;
  else if (b > c) j = -i - k;
  return i + ',' + j;
}
function random(cell, salt) {
  let n =
    Math.imul(cell.q + 119, 73856093) ^
    Math.imul(cell.r - 73, 19349663) ^
    Math.imul(salt, 374761393);
  n = Math.imul(n ^ (n >>> 16), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296;
}
const tau = Math.PI * 2;
const warm = '#e6bb73';
const ice2 = '#aee7e3';
const rose = '#e89791';
const lavender = '#c6badf';
const clamp4 = (t) => Math.max(0, Math.min(1, t));
const ease2 = (t) => {
  t = clamp4(t);
  return t * t * (3 - 2 * t);
};
const part = (t, a, b) => clamp4((t - a) / (b - a));
const cross = (t, a, b) => ease2(part(t, a, b));
const interval = (t, a, b, c, d) => cross(t, a, b) * (1 - cross(t, c, d));
const off = (p, x, y) => [p[0] + x, p[1] + y];
const mix2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
function arc(a, b, u, h = 0.025) {
  return off(mix2(a, b, u), 0, -Math.sin(clamp4(u) * Math.PI) * h);
}
function ink2(g: WorldComposition, ps: number[][], color2: string, w = 18e-4) {
  ribbon(g, ps, color2, w);
}
function oval2(
  g: WorldComposition,
  p: number[],
  x: number,
  y: number,
  fill: string | null,
  edge3?: string,
  _width = 15e-4,
) {
  mark(g, p, x, y, fill);
}
function bezier(
  g: WorldComposition,
  a: number[],
  b: number[],
  c: number[],
  d: number[],
  col: string,
  w: number,
) {
  cord(g, a, b, c, d, col, w);
}
function aura(g: WorldComposition, p: number[], r: number, color2: string, power = 1) {
  glow(g, p, r, color2, power);
}
function relic(g: WorldComposition, key2: string, p: number[], diameter = 0.019, angle = 0) {
  if (diameter <= 1e-4) return;
  g.save();
  g.translate(p[0], p[1]);
  g.rotate(angle);
  diameter *= propScale;
  g.relic(key2, diameter);
  g.restore();
}
function held(g: WorldComposition, s: WorldShot, i: number, k: string, size = 0.02, rotation = 0) {
  const a = s.actors[i];
  if (!a || (a.alpha ?? 1) <= 0) return;
  g.save();
  g.globalAlpha *= a.alpha ?? 1;
  relic(g, k, s.hand(s.actors[i]), size, rotation);
  g.restore();
}
function spark(g: WorldComposition, p: number[], color2: string, r = 4e-3) {
  aura(g, p, r * 2.4, color2, 0.7);
  oval2(g, p, r * 0.65, r * 0.65, '#fff2ce');
}
function waterRing(g: WorldComposition, p: number[], u: number, w: number, _color2 = ice2) {
  if (u > 0 && u < 1) ripple(g, p, 8e-3 + w * u, Math.sin(Math.PI * u));
}
function tether(
  g: WorldComposition,
  a: number[],
  b: number[],
  tension: number,
  color2: string,
  w = 16e-4,
) {
  const slack = 0.018 * (1 - clamp4(tension));
  bezier(g, a, off(mix2(a, b, 0.33), 0, slack), off(mix2(a, b, 0.67), 0, slack), b, color2, w);
}
function scatter(g: WorldComposition, p: number[], u: number, c: string, _count = 9, r = 0.052) {
  burst(g, p, u, c, r);
}
function slit(
  g: WorldComposition,
  p: number[],
  open: number,
  angle: number,
  col: string,
  scale = 1,
) {
  if (open <= 0) return;
  paintSprite(
    g,
    'tornSeam',
    p,
    0.048 * scale * open,
    angle,
    0.15 * scale * Math.min(1, open * 2.4),
  );
  glow(g, p, 0.035 * scale, col, open * 0.53);
}
const marks: Record<string, WorldScenePoint> = {
  W: [-0.47, -0.025],
  L: [-0.29, 0.05],
  J: [-0.15, 0.018],
  A: [-0.065, 7e-3],
  C: [0, 0],
  B: [0.063, 0.025],
  I: [0.16, 0.032],
  R: [0.29, 0.06],
  E: [0.47, -0.055],
  N: [0, -0.28],
  D: [-0.015, 0.3],
  U: [-0.36, -0.24],
  H: [0.3, -0.23],
  Y: [-0.3, 0.24],
  P: [0.32, 0.23],
};
function commonSite(site) {
  if (site.bank) return site;
  const x = site.x,
    z = site.z,
    orientation = site.dx < 0 ? -1 : 1;
  return {
    ...site,
    project(f, l) {
      return [x + f * 0.7 * orientation + l * 0.09, z + l * 0.47 + f * 0.06];
    },
  };
}
function riftSite(site) {
  const lip = site.fateRim?.(site.feature, site.cell);
  if (!lip) return commonSite(site);
  const u = lip.nx,
    v = lip.nz,
    sign = -v < 0 ? -1 : 1;
  return {
    ...site,
    lip,
    project(f, l) {
      const back = 0.12 + l * 0.29;
      return [lip.x - back * u - v * f * 0.58 * sign, lip.z - back * v + u * f * 0.58 * sign];
    },
  };
}
function snapshot(shot: StagedShot) {
  const p = shot.beat + shot.u;
  return {
    ...shot,
    p,
    v: shot.variant,
    at: (a, b) => cross(p, a, b),
    window: (a, b, c, d) => interval(p, a, b, c, d),
    ground(f: number, l: number, wet = false): WorldScenePoint {
      const [x, z] = shot.project(f, l, wet);
      return [x, z * pitch2];
    },
    point(k: string, wet = false): WorldScenePoint {
      const [x, z] = shot.project(...marks[k], wet);
      return [x, z * pitch2];
    },
  };
}
function standAt(s, i, pos, power = 1) {
  const a = s.actors[i],
    from = s.foot(s.actors[i]);
  a.x += (pos[0] - from[0]) * power;
  a.z += ((pos[1] - from[1]) / pitch2) * power;
}
function veil(a, u) {
  a.alpha = clamp4(u);
  a.noGroundShadow = u < 0.97;
}
function story({
  draw,
  terrain,
  stage,
  gear: gear2,
  prepareSite = commonSite,
  acceptSite,
}: Story): WorldIllustration {
  return {
    prepareSite,
    acceptSite,
    terrainIllustration: terrain
      ? (g, shot) => {
          g.save();
          try {
            terrain(g, snapshot(shot));
          } finally {
            g.restore();
          }
        }
      : void 0,
    stageActors(a, shot) {
      stage?.(a, snapshot(shot));
    },
    illustrate(g, shot) {
      g.save();
      try {
        draw(g, snapshot(shot));
      } finally {
        g.restore();
      }
    },
    travelProps(g, shot) {
      if (gear2) {
        g.save();
        try {
          gear2(g, shot);
        } finally {
          g.restore();
        }
      }
    },
  };
}
const shorelineAt = (c, side) =>
  c.shore?.[side] ?? c.xy.map((n, i) => (n + c.near[side].xy[i]) / 2);
const clamp5 = (t) => Math.max(0, Math.min(1, t));
function ease3(t, a, b) {
  const k = clamp5((t - a) / (b - a));
  return k * k * (3 - 2 * k);
}
const offset3 = (p, x, y) => [p[0] + x, p[1] + y];
function reach(a, b, k, h = 0) {
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - h * Math.sin(k * Math.PI)];
}
function stroke(g: WorldComposition, points: number[][], c: string, w = 17e-4) {
  ribbon(g, points, c, w);
}
function oval3(
  g: WorldComposition,
  p: number[],
  x: number,
  y: number,
  c: string | null,
  _edge3?: string,
) {
  mark(g, p, x, y, c);
}
function halo(
  g: WorldComposition,
  p: number[],
  r: number,
  colour: string,
  strength = 0.7,
  flat = 0.65,
) {
  glow(g, p, r, colour, strength, flat);
}
function tether2(g: WorldComposition, a: number[], b: number[], sag: number, c = '#c8ac7c') {
  cord(g, a, reach(a, b, 0.33, -sag), reach(a, b, 0.67, -sag), b, c, 21e-4);
}
function shard(g: WorldComposition, q: number[], c = '#b1d4c3', w = 0.013) {
  const key2 =
    c === '#9dd7dc'
      ? 'iceShard'
      : c === '#8e78a2'
        ? 'amethyst'
        : c === '#9ed5ba'
          ? 'jade'
          : c === '#b79c88'
            ? 'ore'
            : 'stone';
  paintProp(g, key2, q, w);
}
function tag(g: WorldComposition, q: number[], c = '#a8936a', r = 78e-4) {
  const key2 = c === '#d5b177' ? 'scroll' : c === '#986f62' ? 'disc' : 'seal';
  paintProp(g, key2, q, 2.35 * r);
}
function book(g: WorldComposition, q: number[], open = 1) {
  if (open < 1) {
    g.save();
    g.globalAlpha *= 1 - open;
    paintProp(g, 'manual', q, 0.021);
    g.restore();
  }
  if (open > 0) {
    g.save();
    g.globalAlpha *= open;
    paintProp(g, 'book', q, 0.021 + 0.011 * open);
    g.restore();
  }
}
function sword2(g: WorldComposition, q: number[], angle: number, _c = '#adc3c1', scale = 1) {
  const grip = 0.013 * scale * propScale;
  paintProp(
    g,
    'sword',
    offset3(q, grip * Math.cos(angle), grip * Math.sin(angle)),
    0.03 * scale,
    angle - 2.356,
  );
}
function bolts(g: WorldComposition, points: number[][], f: number, c: string) {
  if (f <= 0 || f >= 1) return;
  g.save();
  g.globalAlpha *= Math.sin(Math.PI * f);
  stroke(g, points, c, 45e-4);
  stroke(g, points, '#f8e5b8', 15e-4);
  g.restore();
}
function flecks(g: WorldComposition, p: number[], k: number, c: string, r = 0.036) {
  burst(g, p, k, c, r);
}
function floorRing(g: WorldComposition, p: number[], r: number, c: string, alpha = 1, gap = 0) {
  ring(g, p, r, c, alpha, gap);
}
const marks2 = {
  L: [-0.43, 0.02],
  A: [-0.29, -0.23],
  B: [0.28, -0.25],
  R: [0.43, 0.03],
  D: [0.28, 0.2],
  E: [-0.32, 0.21],
  N: [0, -0.31],
  S: [0, 0.32],
  c: [0, 0],
  l: [-0.17, 0.015],
  r: [0.17, 0.015],
  a: [-0.15, -0.14],
  b: [0.16, -0.14],
  d: [0.15, 0.15],
  e: [-0.15, 0.13],
  n: [0, -0.16],
  s: [0, 0.17],
  x: [-0.074, 0.024],
  y: [0.074, -0.024],
  u: [-0.034, 9e-3],
  v: [0.035, -0.011],
  z: [0, 0.09],
  g: [0.21, -0.05],
};
const worldMark = (s, id) => s.project(...marks2[id]);
function mark2(s: WorldShot, id: string): WorldScenePoint {
  const [x, z] = worldMark(s, id);
  return [x, z * pitch2];
}
function prepare(site) {
  if (site.bank) return site;
  const orient = site.dx < 0 ? -1 : 1,
    tilt = (site.dz < 0 ? -1 : 1) * 0.23;
  return {
    ...site,
    project(f, l) {
      const dx = orient * f * 0.87 - tilt * l,
        dz = tilt * f + 0.82 * l;
      if (!site.cell || fromPlane(site.x + dx, site.z + dz) === site.cell.key)
        return [site.x + dx, site.z + dz];
      let lo = 0,
        hi = 1;
      for (let i = 0; i < 8; i++) {
        const u = (lo + hi) / 2;
        if (fromPlane(site.x + dx * u, site.z + dz * u) === site.cell.key) lo = u;
        else hi = u;
      }
      return [site.x + dx * lo, site.z + dz * lo];
    },
  };
}
function rimSite(site) {
  if (!site.focus || !site.feature) return prepare(site);
  const [cx, cz] = center(site.cell),
    [fx, fz] = site.focus,
    len = Math.hypot(fx - cx, fz - cz) || 1,
    dx = (fx - cx) / len,
    dz = (fz - cz) / len;
  const ice5 = site.feature.terrain === 'crevasse',
    reach2 = ice5 ? len : site.cell.fracture ? 0.71 : 0.84,
    sign = dz < 0 ? -1 : 1;
  function rim2(back, along = 0) {
    return [
      cx + dx * (reach2 - back) + dz * along * sign,
      cz + dz * (reach2 - back) - dx * along * sign,
    ];
  }
  return {
    ...site,
    dx,
    dz,
    rim: rim2,
    project(f, l) {
      return rim2(0.16 + l * 0.36, f * 0.86);
    },
  };
}
function rim(s, back, along) {
  const [x, z] = s.site.rim(back, along);
  return [x, z * pitch2];
}
function pinActor(s, i, p, k) {
  const a = s.actors[i];
  a.x += (p[0] - a.x) * k;
  a.z += (p[1] - a.z) * k;
}
function hide(s, i, enter, full, exit, clear) {
  s.actors[i].alpha = ease3(s.n, enter, full) * (1 - ease3(s.n, exit, clear));
}
function scene(
  draw: Painting,
  travel?: Travel | null,
  direct?: Direct | null,
  extra: WorldIllustration = {},
): WorldIllustration {
  function context(s: WorldShot) {
    return { ...s, n: s.beat + s.u, v: s.variant ?? 0, p: (k) => mark2(s, k) };
  }
  return {
    prepareSite: prepare,
    illustrate(g, s) {
      g.save();
      try {
        draw(g, context(s));
      } finally {
        g.restore();
      }
    },
    travelProps(g, s) {
      if (travel) {
        g.save();
        const held3 = (i, draw2) => {
          const alpha = s.actors[i].alpha ?? 1;
          if (alpha <= 0.01) return;
          g.save();
          g.globalAlpha *= alpha;
          try {
            draw2(s.hand(s.actors[i]));
          } finally {
            g.restore();
          }
        };
        try {
          travel(g, { ...s, held: held3, v: s.variant ?? 0 });
        } finally {
          g.restore();
        }
      }
    },
    stageActors(actors, s) {
      if (direct) direct(context(s));
    },
    ...extra,
  };
}
const ember = '#eea16d';
const pale = '#efe0b3';
const jade2 = '#9dd2b8';
const ice3 = '#9dd7dc';
function itemPath(s, start, moves) {
  const pos = (k) => (typeof k === 'number' ? s.hand(s.actors[k]) : s.p(k));
  let q = pos(start);
  for (const [a, b, k, h = 0] of moves) q = reach(q, pos(k), ease3(s.n, a, b), h);
  return q;
}
function disc(g: WorldComposition, p: number[], r: number, color2: string) {
  const key2 =
    color2 === pale ? 'cup' : color2 === jade2 ? 'seal' : color2 === ice3 ? 'gem' : 'disc';
  paintProp(g, key2, p, r * 2.35);
}
function bolt3(g: WorldComposition, a: number[], b: number[], f: number, c: string) {
  bolts(g, [a, reach(a, b, 0.32, 8e-3), reach(a, b, 0.54, -6e-3), reach(a, b, 0.7, 8e-3), b], f, c);
}
const gold = '#f1d38a';
const ruby = '#d57b89';
const jade3 = '#9ed5ba';
const chalk = '#c9bed8';
const blue = '#b4d9e0';
const ink3 = '#4b4345';
const pick = (a, v) => (Array.isArray(a) ? a[v] : a);
const things = {
  sword: (g, p, c) => sword2(g, p, -0.53, c, 1.04),
  book: (g, p, c, u) => book(g, p, u),
  seal: (g, p, c) => paintProp(g, c === gold ? 'disc' : 'seal', p, 0.019),
  egg: (g, p) => paintProp(g, 'egg', p, 0.017),
  pill: (g, p) => paintProp(g, 'pill', p, 0.013),
  ruby: (g, p) => paintProp(g, 'ruby', p, 0.015),
  gourd: (g, p) => paintProp(g, 'gourd', offset3(p, 0, 8e-3 * propScale), 0.017, -0.36),
  censer: (g, p) => paintProp(g, 'incense', p, 0.027),
  bell: (g, p) => paintProp(g, 'bell', p, 0.021),
  lantern: (g, p) => paintProp(g, 'lantern', p, 0.02),
  mirror: (g, p) => paintProp(g, 'mirror', p, 0.022),
  fan: (g, p, c, u) =>
    paintProp(g, 'fan', offset3(p, 0, -9e-3 * propScale), 0.012 + 0.021 * u, 0, 0.019),
  spool: (g, p) => paintProp(g, 'spool', p, 0.024),
  brush: (g, p) => paintProp(g, 'brush', p, 0.023),
  flute: (g, p) => paintProp(g, 'flute', p, 0.026, 0.32),
  chain: (g, p) => paintProp(g, 'chain', p, 0.025, 0.36),
  mask: (g, p) => paintProp(g, 'mask', p, 0.02),
  arrow: (g, p) => paintProp(g, 'arrow', p, 0.029, -2.86),
  stone: (g, p, c) => paintProp(g, c === '#bf7058' ? 'ore' : 'stone', p, 0.028),
  needle: (g, p) => paintProp(g, 'needle', p, 0.022, 0.32),
};
function paintedToe(cell) {
  const [x, y] = cell.xy;
  if (cell.terrain.endsWith('Pillar'))
    return [x + (random(cell, 121) - 0.5) * 0.27, y + 0.1 + random(cell, 573) * 0.11];
  if (cell.terrain === 'cinderRidge')
    return [x + (random(cell, 861) - 0.5) * 0.3, y + 0.12 + random(cell, 692) * 0.12 + 0.14];
  if (cell.terrain === 'forest')
    return [x + (random(cell, 201) - 0.5) * 0.38, y + 0.22 + (random(cell, 457) - 0.5) * 0.2];
  if (cell.terrain === 'unfinishedScarp') return [x, y + 0.43];
}
function featureSite(venue) {
  const site = rimSite(venue),
    cell = site.feature,
    toe = cell && paintedToe(cell);
  if (!toe) return site;
  const side = site.dx < 0 ? -1 : 1,
    x = toe[0] - 0.13 * side,
    z = (toe[1] + 0.12) / pitch2;
  function rim2(back, along = 0) {
    return [toe[0] + side * along, (toe[1] + 0.035) / pitch2 + back];
  }
  return {
    ...site,
    x,
    z,
    rim: rim2,
    project(f, l) {
      return [x + side * f * 0.84, z + l * 0.72];
    },
  };
}
function surface(s) {
  const site = s.site,
    cell = site.feature;
  if (!cell) return s.p('g');
  const toe = paintedToe(cell);
  if (toe) return offset3(toe, 0, cell.terrain === 'forest' ? -0.13 : -0.078);
  const foot = site.rim(-0.068, 0.01),
    p = [foot[0], foot[1] * pitch2];
  return cell.terrain === 'fireLake' ? reach(p, cell.xy, 0.27) : p;
}
const point = (s, k) => (k === 'F' ? surface(s) : /^\d$/.test(k) ? s.hand(s.actors[+k]) : s.p(k));
const progress = (s, a, b) => ease3(s.n, a, b);
function at(s, path) {
  return s.follow(path, (key) => point(s, key));
}
function item(
  shape: keyof typeof things,
  color: string | string[],
  paths: WorldAttachmentPath<WorldAnchor>[],
  settings: Visibility = {},
) {
  return { shape, color, paths, ...settings };
}
function disappearAt(it: Visibility, v: number) {
  return it.consumedByTake?.[v] ?? it.disappear;
}
function color(item3, s) {
  return pick(item3.color, s.v);
}
function lit(g: WorldComposition, q: number[], c: string, a: number) {
  if (a < 0.01) return;
  halo(g, q, 0.035, c, 0.63 * a);
  oval3(g, q, 24e-4, 19e-4, '#f6e4bd');
}
function drawItem(g: WorldComposition, item3, q: number[], s) {
  const u = s.n === void 0 ? 0 : ease3(s.n, 0.8, 2) * (1 - ease3(s.n, 7.55, 8.65));
  things[item3.shape](g, q, color(item3, s), u);
}
function writeEffects(g: WorldComposition, s, events, items) {
  const pos = (k) =>
    k.startsWith('$')
      ? at(s, items[+k.slice(1)].paths[s.v] ?? items[+k.slice(1)].paths[0])
      : point(s, k);
  for (const event2 of events) {
    const [type, a, b, source, target, c, amount = 0.05] = event2;
    if (s.n <= a || s.n >= b) continue;
    const k = (s.n - a) / (b - a),
      from = pos(source),
      to = pos(target),
      fade2 = Math.min(1, Math.min(k, 1 - k) * 7);
    g.save();
    g.globalAlpha *= fade2;
    if (type === 'line') {
      tether2(g, from, to, 0.014 * (1 - k) + 3e-3, c);
      const u = (k * 1.65) % 1;
      lit(g, reach(from, to, u, -8e-3), c, 0.78);
    }
    if (type === 'pour') {
      const h = Math.sin(k * Math.PI),
        head = reach(from, to, Math.min(1, k * 5), 0.01);
      stroke(g, [from, reach(from, head, 0.57, -5e-3), head], c, 27e-4);
      for (let i = 0; i < 3; i++) {
        const q = reach(from, to, (k * 2.6 + i / 3) % 1);
        oval3(g, q, 19e-4, 28e-4, c);
      }
      lit(g, head, c, 0.55 * h);
    }
    if (type === 'pulse') {
      const u = (k * 2.7) % 1;
      const q = reach(from, to, u, 0.024);
      halo(g, q, 0.019, c, 0.85);
      for (let j = 1; j < 4; j++) {
        const lag = Math.max(0, u - 0.035 * j);
        stroke(g, [reach(from, to, lag, 0.024), q], c, 19e-4 * (1 - j * 0.16));
      }
    }
    if (type === 'strike') {
      let u = (k * 2) % 1;
      const q = reach(from, to, Math.min(1, u * 3), 0.013);
      bolts(
        g,
        [from, reach(from, q, 0.32, -7e-3), reach(from, q, 0.55, 0.01), q],
        Math.min(0.98, u * 1.04),
        c,
      );
      flecks(g, to, ease3(u, 0.25, 0.94), c, amount);
    }
    if (type === 'crack') {
      const tip = reach(from, to, ease3(k, 0, 0.65));
      stroke(
        g,
        [from, reach(from, tip, 0.38, 4e-3), reach(from, tip, 0.62, -7e-3), tip],
        ink3,
        38e-4,
      );
      stroke(g, [from, reach(from, tip, 0.38, 4e-3), reach(from, tip, 0.62, -7e-3), tip], c, 18e-4);
    }
    if (type === 'ring') {
      floorRing(g, from, 0.013 + amount * k, c, 1 - k * 0.55);
      lit(g, from, c, 1 - k);
    }
    if (type === 'fall') {
      for (let j = 0; j < 4; j++) {
        const u = Math.max(0, Math.min(1, k * 1.4 - j * 0.115));
        if (u <= 0 || u >= 1) continue;
        const end2 = offset3(to, (j - 1.5) * 0.01, (j % 2) * 4e-3);
        shard(g, reach(from, end2, u, 0.024 + 6e-3 * j), c, 9e-3 + j * 14e-4);
      }
    }
    if (type === 'breath') {
      for (let j = 0; j < 3; j++) {
        const u = (k * 2 + j * 0.33) % 1;
        const q = reach(from, to, u, 0.016);
        halo(g, q, 0.013, c, 0.75);
      }
    }
    g.restore();
  }
}
function incident2({ items = [], effects = [], finish, actors, extra = {} }: Script) {
  const paint = (g, s) => {
    for (const it of items) {
      const path = it.paths[s.v] ?? it.paths[0];
      if (it.appear && s.n < it.appear[0]) continue;
      const gone = disappearAt(it, s.v);
      if (gone && s.n > gone[1]) continue;
      g.save();
      if (it.appear) g.globalAlpha *= progress(s, ...it.appear);
      if (gone) g.globalAlpha *= 1 - progress(s, ...gone);
      drawItem(g, it, at(s, path), s);
      g.restore();
    }
    writeEffects(g, s, typeof effects === 'function' ? effects(s.v) : effects, items);
    if (finish) finish(g, s);
  };
  const travel = (g, s) => {
    for (const it of items) {
      if ((!s.returning && it.appear) || (s.returning && disappearAt(it, s.v))) continue;
      const path = it.paths[s.v] ?? it.paths[0],
        key = s.returning ? (path.moves?.at(-1)?.to ?? path.from) : path.from;
      if (typeof key !== 'string' && 'hand' in key)
        s.held(
          s.actors.findIndex((a) => a.id === key.hand),
          (q) => drawItem(g, it, q, s),
        );
    }
  };
  return scene(paint, travel, actors, { prepareSite: featureSite, ...extra });
}
const e = (...args: EffectCue) => args;
function chosen(v, common, ...versions) {
  return [...common, ...versions[v]];
}
function item2(
  g: WorldComposition,
  key2: string,
  pos: number[],
  size = 0.023,
  angle = 0,
  visibility = 1,
) {
  if (visibility < 1e-3 || size <= 1e-4) return;
  g.save();
  g.globalAlpha *= Math.min(1, visibility);
  g.translate(pos[0], pos[1]);
  g.rotate(angle);
  size *= propScale;
  g.relic(key2, size);
  g.restore();
}
function carry(
  g: WorldComposition,
  s: WorldShot,
  i: number,
  key2: string,
  size = 0.023,
  angle = 0,
) {
  item2(g, key2, s.hand(s.actors[i]), size, angle, s.actors[i].alpha ?? 1);
}
function gear(...parts) {
  return (g, s) => {
    for (const [i, key2, size, condition] of parts)
      if (!condition || condition === (s.returning ? 'out' : 'in')) carry(g, s, i, key2, size);
  };
}
function route(s, initial, ...moves) {
  let p = initial;
  for (const [from, to, dest, bend = 0] of moves) p = arc(p, dest, s.at(from, to), bend);
  return p;
}
function flow(g: WorldComposition, pts: number[][], u: number, color2: string, width = 21e-4) {
  const lengths = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])),
    total = lengths.reduce((a, b) => a + b, 0);
  let rest = clamp4(u) * total;
  const active = [pts[0]];
  for (let j = 0; j < lengths.length && rest > 0; j++) {
    const step3 = lengths[j];
    active.push(mix2(pts[j], pts[j + 1], Math.min(1, rest / (step3 || 1))));
    rest -= step3;
  }
  ink2(g, active, color2, width);
  return active.at(-1);
}
function pulse(g: WorldComposition, q: number[], u: number, tint: string, r = 0.055) {
  if (u <= 0 || u >= 1) return;
  g.save();
  g.globalAlpha *= Math.sin(Math.PI * u);
  oval2(g, q, r * u, r * u * 0.39, null, tint, 2e-3);
  g.restore();
}
function waterside(site) {
  const { bank } = site;
  return {
    ...site,
    project(f, l, wet) {
      const n = Math.max(-5.7, Math.min(5.7, 13 * l + 4 * f)),
        lip = bank.water(n, 0),
        inside = bank.water(n, 0.5);
      if (wet) return bank.water(n, clamp4(0.26 + f * 0.25));
      const len = Math.hypot(inside[0] - lip[0], inside[1] - lip[1]) || 1,
        depth = 0.037 + (0.46 - f) * 0.083;
      return [
        lip[0] + ((lip[0] - inside[0]) * depth) / len,
        lip[1] + ((lip[1] - inside[1]) * depth) / len,
      ];
    },
  };
}
function fringe(site) {
  const f = center(site.feature),
    host = center(site.cell),
    dist = Math.hypot(host[0] - f[0], host[1] - f[1]) || 1,
    ux = (host[0] - f[0]) / dist,
    uz = (host[1] - f[1]) / dist;
  const mirror = site.feature.terrain === 'mirror',
    ridge2 = site.feature.terrain === 'ridge';
  const from = mirror ? 0.54 : ridge2 ? 0.47 : 0.41,
    base2 = mix2(f, host, from);
  if (ridge2) {
    base2[0] = f[0] + 0.29 * ux;
    base2[1] = f[1] + 0.8;
  }
  const bx = base2[0],
    bz = base2[1],
    nx = ridge2 ? 0 : ux,
    nz = ridge2 ? 1 : uz;
  return {
    ...site,
    x: bx,
    z: bz,
    featureGround: [bx - nx * 0.095, (bz - nz * 0.095) * pitch2],
    inside: [bx - nx * 0.19, (bz - nz * 0.19) * pitch2],
    project(a, b) {
      return [bx + a * 0.66 + b * 0.085 + nx * 0.075, bz + b * 0.39 + a * 0.032 + nz * 0.075];
    },
  };
}
function event(land2, details) {
  return story({
    prepareSite: land2 === 'water' ? waterside : land2 === 'fateChasm' ? riftSite : fringe,
    ...details,
  });
}
function ribbon2(
  g: WorldComposition,
  a: number[],
  b: number[],
  phase: number,
  tint: string,
  w = 2e-3,
) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    len = Math.hypot(dx, dy) || 1,
    n = [-dy / len, dx / len],
    k = Math.sin(phase) * 0.015;
  bezier(
    g,
    a,
    off(mix2(a, b, 0.32), n[0] * k, n[1] * k),
    off(mix2(a, b, 0.68), -n[0] * k, -n[1] * k),
    b,
    tint,
    w,
  );
}
const painted = (cell) => cell.xy;
const length = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const worldPoint = (p) => [p[0], p[1] / pitch2];
const vec = (a, b) => {
  const d = length(a, b) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const scaled = (o, d, k) => [o[0] + d[0] * k, o[1] + d[1] * k];
function findBridge(w, cell, feature) {
  return w.encounterGeometry?.islandCrossings?.find(
    (e2) =>
      (e2.start.key === cell.key || e2.end.key === cell.key) &&
      e2.span.some((c) => c.key === feature.key),
  );
}
const outlet = (streams, feature) =>
  streams?.find((ch) => ch.at(-1)?.key === feature?.key && ch.outletSide !== void 0);
const coastMaps = new WeakMap();
function coastFor(site, cell) {
  const atlas = site.survey.encounterGeometry;
  if (!atlas?.islandCrossings) return cell;
  if (!coastMaps.has(atlas)) {
    const cells = new Map(),
      queue = atlas.islandCrossings
        .flatMap((e2) => [e2.start, e2.end])
        .filter((c) => c.biome === 'enlightenment');
    for (const c of queue) {
      if (cells.has(c.key)) continue;
      cells.set(c.key, c);
      for (const n of c.near) if (n?.biome === 'enlightenment' && !cells.has(n.key)) queue.push(n);
    }
    coastMaps.set(atlas, cells);
  }
  return coastMaps.get(atlas).get(cell.key) ?? cell;
}
const strandIndex = new WeakMap();
function nearestStrand(w, cell, feature) {
  let index = strandIndex.get(w);
  if (!index) {
    index = new Map();
    strandIndex.set(w, index);
    for (const line2 of w.encounterGeometry?.plateStrands ?? [])
      for (const [i, p] of [line2.a, line2.b].entries()) {
        const key2 = fromPlane(p.x, p.y / pitch2),
          entry = { line: line2, i, p: [p.x, p.y] };
        if (!index.has(key2)) index.set(key2, []);
        index.get(key2).push(entry);
      }
  }
  return index
    .get(feature.key)
    ?.reduce((a, b) => (length(a.p, cell.xy) < length(b.p, cell.xy) ? a : b));
}
function accepts(kind, cell, feature, w) {
  if (kind === 'falls') return !!outlet(w.isleStreams, feature);
  if (kind === 'arch') return !!findBridge(w, cell, feature);
  if (kind === 'strand') return !!nearestStrand(w, cell, feature);
  if (kind === 'ridge' || kind === 'iron') return cell.xy[1] > feature.xy[1] + 0.22;
  if (kind === 'forge') {
    if (!w.encounterGeometry?.forgePulses?.has(cell.key)) return false;
    for (const n of cell.near.filter(Boolean).flatMap((n2) => [n2, ...n2.near.filter(Boolean)])) {
      if (
        !['temperingIron', 'ridge', 'mountain', 'rock', 'reformingRidge', 'forest'].includes(
          n.terrain,
        )
      )
        continue;
      const dx = Math.abs(n.xy[0] - cell.xy[0]),
        dy = n.xy[1] - cell.xy[1];
      if (dx < 1.2 && dy > -0.05 && dy < 1.85) return false;
    }
  }
  return true;
}
function setStage(kind, site) {
  const c = site.cell,
    f = site.feature,
    w = site.survey;
  let start = painted(c),
    end2 = off(start, 0.21, 0),
    origin = start;
  if (kind === 'falls') {
    const stream = outlet(site.survey.isleStreams, f) ?? outlet(w.isleStreams, f),
      lip = shorelineAt(coastFor(site, f), stream.outletSide);
    const toward = vec(painted(f), lip),
      side = vec(painted(f), painted(c));
    const tangent = [-toward[1], toward[0]],
      sign = tangent[0] * side[0] + tangent[1] * side[1] < 0 ? -1 : 1;
    start = lip;
    end2 = off(scaled(lip, toward, 0.045), 0, 0.135);
    origin = scaled(scaled(lip, toward, -0.13), tangent, sign * 0.28);
  } else if (kind === 'rim' || kind === 'arch') {
    if (kind === 'arch') {
      const e2 = findBridge(w, c, f),
        first = e2.start.key === c.key;
      start = first ? e2.shoreA : e2.shoreB;
      end2 = scaled(start, vec(start, first ? e2.shoreB : e2.shoreA), 0.3);
    } else {
      start = shorelineAt(coastFor(site, c), c.near.indexOf(f));
      end2 = scaled(start, vec(painted(c), start), 0.19);
    }
    origin = scaled(start, vec(painted(c), start), -0.1);
  } else if (kind === 'strand') {
    const e2 = nearestStrand(w, c, f),
      b = e2.i ? e2.line.a : e2.line.b;
    start = e2.p;
    end2 = scaled(start, vec(start, [b.x, b.y]), Math.min(0.32, length(start, [b.x, b.y]) * 0.6));
    origin = scaled(start, vec(start, end2), -0.065);
  } else if (kind === 'ridge' || kind === 'iron') {
    start = off(painted(f), (painted(c)[0] - painted(f)[0]) * 0.27, 0.71);
    end2 = off(start, 0.06, -0.12);
    origin = off(start, 0, 0.057);
  } else if (kind === 'forge') {
    const pulse2 = w.encounterGeometry.forgePulses.get(c.key);
    start = pulse2.a;
    end2 = pulse2.b;
    origin = off(start, 0, 0.016);
  } else if (kind === 'plate') {
    start = mix2(painted(c), painted(f), 0.74);
    end2 = mix2(painted(c), painted(f), 0.91);
    origin = off(start, 0, 0.021);
  }
  const [x, z] = worldPoint(origin),
    dir = vec(start, end2);
  const shoreline = ['rim', 'falls', 'arch'].includes(kind),
    axis = shoreline ? [-dir[1], dir[0]] : [1, 0.12];
  if (axis[0] < 0) {
    axis[0] *= -1;
    axis[1] *= -1;
  }
  return {
    ...site,
    x,
    z,
    source: start,
    mouth: end2,
    project(f2, l) {
      return [
        x + axis[0] * f2 * 0.68 - axis[1] * l * 0.28,
        z + (axis[1] * f2 * 0.54 + axis[0] * l * 0.4) / pitch2,
      ];
    },
  };
}
function film({ place, draw, terrain, stage, gear: gear2 }: Story & { place: string }) {
  return story({
    draw,
    terrain,
    stage,
    gear: gear2,
    acceptSite: (c, f, w) => accepts(place, c, f, w),
    prepareSite: (site) => setStage(place, site),
  });
}
const src = (s) => s.site.source;
const end = (s) => s.site.mouth;
const base = (s, i) => off(s.foot(s.actors[i]), 0, -s.bodyHeight(s.actors[i]) * 0.5);
const tints = {
  sky: '#a3d6df',
  gold: '#ecc784',
  ember: '#edab7d',
  violet: '#c6b8dd',
  red: '#d99188',
  white: '#f0e8cb',
};
function curveAt(s, waypoints) {
  let source = waypoints[0][1];
  for (let i = 1; i < waypoints.length; i++) {
    const [time, to, height = 0] = waypoints[i],
      t0 = waypoints[i - 1][0];
    if (s.p <= time) return arc(source, to, s.at(t0, time), height);
    source = to;
  }
  return source;
}
function breath(
  g: WorldComposition,
  s: Frame,
  a: number[],
  b: number[],
  lo: number,
  hi: number,
  col: string,
  height = 0.026,
  width = 25e-4,
) {
  const u = s.at(lo, hi);
  if (u <= 0 || u >= 1) return;
  const p = arc(a, b, u, height),
    q = arc(a, b, Math.max(0, u - 0.24), height),
    m = arc(a, b, Math.max(0, u - 0.1), height);
  ink2(g, [q, m, p], col, width);
  aura(g, p, 0.012, col, 0.7);
}
function shock(g: WorldComposition, s: Frame, p: number[], time: number, col: string, r = 0.065) {
  const u = clamp4((s.p - time) / 0.7);
  scatter(g, p, u, col, 8, r);
  waterRing(g, p, u, r * 0.8, col);
}
function knot(
  g: WorldComposition,
  s: Frame,
  from: number[],
  to: number[],
  lo: number,
  hi: number,
  col: string,
  slack = 0.025,
) {
  const k = s.window(lo, lo + 0.23, hi - 0.22, hi);
  if (k <= 0) return;
  g.save();
  g.globalAlpha *= k;
  const tip = mix2(from, to, s.at(lo, lo + 0.35));
  bezier(
    g,
    from,
    off(mix2(from, tip, 0.27), 0, slack),
    off(mix2(from, tip, 0.67), 0, slack * 0.7),
    tip,
    col,
    17e-4,
  );
  g.restore();
}
function blinking(
  g: WorldComposition,
  s: Frame,
  p: number[],
  lo: number,
  hi: number,
  col: string,
  r = 0.037,
) {
  const a = s.window(lo, lo + 0.4, hi - 0.33, hi);
  if (a > 0) aura(g, p, r, col, a * (0.61 + 0.28 * Math.cos(s.t * 3.3)));
}
function moveTo(a, s, i, p, show, h) {
  if (show <= 0) return;
  const [x, z] = worldPoint(p),
    actor = a[i];
  actor.x += (x - actor.x) * show;
  actor.z += (z - actor.z) * show;
  if (h !== void 0) {
    actor.h += (h - actor.h) * show;
    if (h > 0.015) {
      actor.sword = ['jade', 'starflash', 'cleaver'][s.v];
      actor.noGroundShadow = true;
    }
  }
}
function apparition(a, s, i, k, origin, full, vanish, finish) {
  const u = s.at(origin, full) * (1 - s.at(vanish, finish)),
    actor = a[i];
  actor.alpha = u * 0.89;
  const [x, z] = worldPoint(k);
  actor.x = x + (actor.x - x) * u;
  actor.z = z + (actor.z - z) * u;
  actor.sword = void 0;
}
const atTake = (a, i) => (Array.isArray(a) ? a[i] : a);
function prop(
  paint: string,
  width: number,
  owner: Carrier,
  winner: Carrier,
  tracks: WorldAttachmentPath<WorldAnchor>[],
  options: PropMovement = {},
) {
  return { paint, width, owner, winner, tracks, ...options };
}
function station(s, mark3) {
  const source = src(s),
    edge3 = end(s);
  switch (mark3) {
    case 'o':
      return source;
    case 'e':
      return edge3;
    case 'mid':
      return mix2(source, edge3, 0.5);
    case 'lip':
      return off(source, 0, -0.019);
    case 'cloud':
      return off(edge3, 0.02, -0.125);
    case 'low':
      return off(edge3, 0.015, 0.096);
    case 'air':
      return off(source, -0.039, -0.095);
    case 'east':
      return off(edge3, 0.081, -0.029);
    case 'west':
      return off(source, -0.079, -0.026);
    default:
      return s.point(mark3);
  }
}
function run({ place, props = [], fx, stage }: Sequence) {
  const canDraw = (s, p) =>
    s.at(p.show ?? -0.2, (p.show ?? -0.2) + 0.18) *
    (1 - s.at(p.hide ?? 10.2, (p.hide ?? 10.2) + 0.22));
  return film({
    place,
    stage,
    gear(g, s) {
      for (const p of props) {
        const carrier = atTake(s.returning ? p.winner : p.owner, s.variant);
        if (carrier == null) continue;
        held(g, s, carrier, p.paint, p.width, p.angle ?? 0);
      }
    },
    draw(g, s) {
      const marks3 = { O: src(s), E: end(s) };
      for (const [i, p] of props.entries()) {
        const pos = s.follow(p.tracks[s.v] ?? p.tracks[0], (key) => station(s, key));
        marks3[i] = pos;
        const alpha = canDraw(s, p);
        if (alpha <= 3e-3) continue;
        g.save();
        g.globalAlpha *= alpha;
        const angle =
          (p.angle ?? 0) +
          (p.spin ?? 0) * Math.sin(Math.PI * s.at(p.turn?.[0] ?? 3, p.turn?.[1] ?? 6));
        relic(g, p.paint, pos, p.width, angle);
        g.restore();
      }
      fx?.(g, s, marks3);
    },
  });
}
const { sky: sky4, gold: gold5, violet: violet3, white: white4, ember: ember4 } = tints;
const jade4 = '#c5dbc6';
const ice4 = '#b5dae3';
const amber = '#e4bc83';
const violet4 = '#c5b2df';
function at2(s, target) {
  if (typeof target === 'number') return s.hand(s.actors[target]);
  if (typeof target === 'string') return s.p(target);
  return target;
}
function moved(s, first, legs) {
  let previous = at2(s, first);
  for (const [start, end2, dest, lift = 0] of legs) {
    if (s.n < start) break;
    const next = at2(s, dest);
    if (s.n < end2) return reach(previous, next, ease3(s.n, start, end2), lift);
    previous = next;
  }
  return previous;
}
function ledge(s, back = 0, along = 0, height = 0) {
  const [x, z] = s.site.rim(back, along);
  return [x, z * pitch2 - height];
}
function ledgeSite(site) {
  if (site.feature?.terrain === 'crevasse') return rimSite(site);
  const [cx, cz] = center(site.cell),
    [fx, fz] = center(site.feature);
  const d = Math.hypot(fx - cx, fz - cz) || 1,
    dx = (fx - cx) / d,
    dz = (fz - cz) / d,
    edge3 = d / 2;
  const side = site.cell.near.indexOf(site.feature);
  const coast = site.survey.encounterGeometry?.skyCoast?.get(
    site.cell.q + ',' + site.cell.r + ':' + side,
  );
  const [rx, rz] = coast ?? [cx + dx * edge3, cz + dz * edge3];
  function rim2(back, along = 0) {
    return [rx - dx * back - dz * along, rz - dz * back + dx * along];
  }
  const footing = coast && site.cell.fracture ? 0.38 : 0.27;
  return {
    ...site,
    dx,
    dz,
    rim: rim2,
    project(f, l) {
      return rim2(footing + l * 0.4, f * 0.64);
    },
  };
}
function token(g: WorldComposition, q: number[], c = jade4, width = 0.015, kind = 'jade') {
  const key2 = kind === 'jade' ? (c === ice4 ? 'gem' : c === amber ? 'disc' : 'jade') : kind;
  const angle = kind === 'needle' ? 0.4 : kind === 'arrow' ? -2.86 : 0;
  paintProp(g, key2, q, width * 1.12, angle);
}
function current(g: WorldComposition, route2: number[][], t: number, colour: string, alpha = 1) {
  if (alpha < 3e-3) return;
  g.save();
  g.globalAlpha *= alpha;
  for (let i = 0; i < route2.length - 1; i++) {
    const a = route2[i],
      b = route2[i + 1];
    g.globalAlpha *= 0.21;
    stroke(g, [a, b], colour, 21e-4);
    g.globalAlpha /= 0.21;
    for (let j = 0; j < 3; j++) {
      const p = (((t * 0.59 + j * 0.32 - i * 0.19) % 1) + 1) % 1;
      const from = reach(a, b, Math.max(0, p - 0.12)),
        to = reach(a, b, p);
      stroke(g, [from, to], colour, 16e-4 + (7e-4 * j) / 3);
    }
  }
  g.restore();
}
function spark2(g: WorldComposition, p: number[], t: number, colour: string, r = 0.032) {
  if (t <= 0 || t >= 1) return;
  g.save();
  g.globalAlpha *= Math.sin(t * Math.PI);
  halo(g, p, r, colour, 0.66);
  for (let k = 0; k < 5; k++) {
    const angle = k * 2.39 + t * 0.78,
      x = Math.cos(angle) * r,
      y = Math.sin(angle) * r * 0.56;
    const a = offset3(p, x * t, y * t),
      b = offset3(p, x * (0.12 + t), y * (0.12 + t));
    stroke(g, [a, b], colour, 17e-4);
  }
  g.restore();
}
function pocketCreature(s, i, source, enter, stepOut, reenter, leave) {
  const a = s.actors[i],
    out = ease3(s.n, enter, stepOut),
    back = ease3(s.n, reenter, leave);
  const hold = 1 - out + out * back;
  a.x += (source[0] - a.x) * hold;
  a.z += (source[1] / pitch2 - a.z) * hold;
  a.alpha = out * (1 - back);
}
export {
  paintProp,
  paintSprite,
  frame,
  pitch2,
  ribbon,
  mark,
  glow,
  burst,
  ring,
  propScale,
  shadow,
  ripple,
  SQRT3,
  center,
  gate,
  held,
  story,
  veil,
  part,
  standAt,
  tau,
  off,
  arc,
  relic,
  mix2,
  bezier,
  waterRing,
  aura,
  scatter,
  ice2,
  oval2,
  clamp4,
  slit,
  warm,
  tether,
  lavender,
  rose,
  riftSite,
  shorelineAt,
  ink2,
  spark,
  interval,
  offset3,
  scene,
  itemPath,
  disc,
  flecks,
  ease3,
  ember,
  floorRing,
  bolt3,
  jade2,
  hide,
  worldMark,
  pinActor,
  mark2,
  stroke,
  halo,
  reach,
  sword2,
  ice3,
  book,
  tether2,
  shard,
  pale,
  tag,
  oval3,
  rim,
  rimSite,
  incident2,
  item,
  gold,
  chosen,
  e,
  jade3,
  blue,
  ruby,
  chalk,
  event,
  gear,
  route,
  item2,
  ribbon2,
  carry,
  pulse,
  flow,
  random,
  tints,
  prop,
  run,
  curveAt,
  moveTo,
  knot,
  shock,
  breath,
  blinking,
  apparition,
  film,
  end,
  src,
  base,
  sky4,
  white4,
  ember4,
  gold5,
  violet3,
  ledgeSite,
  token,
  ledge,
  moved,
  current,
  ice4,
  spark2,
  jade4,
  amber,
  pocketCreature,
  violet4,
  surface,
};
