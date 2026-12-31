/**
 * Pure geometry for the roadmap ascent.
 *
 * Everything here works in a two-axis space that the SVG layers render with
 * `preserveAspectRatio="none"`: x runs 0 to 100 and stretches with the dialog width,
 * y is in pixels and matches the scroll height one to one. Strokes carry
 * `vector-effect="non-scaling-stroke"` so the horizontal stretch never thickens them,
 * and the waypoints themselves are DOM elements positioned at `left: x%`, so nothing
 * that needs to stay circular is ever distorted.
 */

/** The two lanes the trail switchbacks between, as a percentage of the width. */
export const LANE_LEFT = 37;
export const LANE_RIGHT = 63;

/** Vertical distance between waypoints. */
export const NODE_GAP = 196;
/**
 * Headroom above the topmost waypoint, where the trail dissolves into mist. Deep enough
 * that the summit still reads once the explanatory caption is laid over the top of the
 * panel, rather than the caption sitting on the last waypoint.
 */
export const TOP_PAD = 380;
/** Room below the lowest waypoint for the marker where the climb began. */
export const BOTTOM_PAD = 168;

export interface TrailPoint {
  /** 0 to 100, across the width. */
  x: number;
  /** Pixels from the top of the scroll content. */
  y: number;
  /** Which side of the trail this waypoint's card sits on. */
  side: 'left' | 'right';
}

/** Deterministic hash in [0, 1). Keeps the ridges identical between renders. */
const hash = (i: number, seed: number): number => {
  const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export const ascentHeight = (nodeCount: number): number =>
  TOP_PAD + Math.max(0, nodeCount - 1) * NODE_GAP + BOTTOM_PAD;

/** Waypoint positions, ordered bottom of the mountain to top. */
export const trailPoints = (nodeCount: number): TrailPoint[] => {
  const height = ascentHeight(nodeCount);
  return Array.from({ length: nodeCount }, (_, i): TrailPoint => {
    const onLeft = i % 2 === 0;
    // A small deterministic wander stops the switchbacks reading as a zigzag graphic.
    const wander = (hash(i, 4) - 0.5) * 5;
    return {
      x: (onLeft ? LANE_LEFT : LANE_RIGHT) + wander,
      y: height - BOTTOM_PAD - i * NODE_GAP,
      side: onLeft ? 'left' : 'right',
    };
  });
};

/** Smooth switchback through a run of points, with vertical tangents at each waypoint. */
const curveThrough = (points: TrailPoint[]): string => {
  if (points.length === 0) return '';
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1];
    const to = points[i];
    const lean = (from.y - to.y) * 0.45;
    d +=
      ` C ${from.x.toFixed(2)} ${(from.y - lean).toFixed(2)}` +
      ` ${to.x.toFixed(2)} ${(to.y + lean).toFixed(2)}` +
      ` ${to.x.toFixed(2)} ${to.y.toFixed(2)}`;
  }
  return d;
};

export interface TrailPaths {
  /** Ground already covered: the start marker up to and including the current waypoint. */
  walked: string;
  /** The way on, drawn dashed and fading out into the mist above the last waypoint. */
  /** The stretch being cut right now: everything between the last shipped and last active. */
  current: string;
  ahead: string;
}

/**
 * Cuts the trail into the three states the mountain has to tell apart.
 *
 * A single walked/ahead split is not enough: work that is underway would have to borrow
 * either the solid line of finished work or the cold dots of work not started, and either
 * way it reads as something it is not. So the stretch covering the entries in progress is
 * its own segment, drawn between the last shipped waypoint and the last active one.
 *
 * Consecutive segments share the waypoint they meet at, so the stroke stays continuous.
 * Both indices may be -1, meaning nothing shipped and nothing started respectively.
 */
export const trailPaths = (
  points: TrailPoint[],
  shippedIndex: number,
  walkedIndex: number,
): TrailPaths => {
  if (points.length === 0) return { walked: '', current: '', ahead: '' };

  const last = points.length - 1;
  const height = points[0].y + BOTTOM_PAD;
  const start: TrailPoint = { x: 50, y: height - BOTTOM_PAD * 0.42, side: 'left' };
  const vanish: TrailPoint = { x: 50, y: points[last].y - TOP_PAD * 0.62, side: 'left' };

  const shipped = Math.min(shippedIndex, last);
  const walked = Math.min(Math.max(walkedIndex, shipped), last);

  // Where each segment picks up: the waypoint the previous one ended on, or the marker at
  // the foot of the climb when there is no previous waypoint.
  const afterShipped = shipped >= 0 ? points[shipped] : start;
  const afterWalked = walked >= 0 ? points[walked] : start;

  return {
    walked: shipped >= 0 ? curveThrough([start, ...points.slice(0, shipped + 1)]) : '',
    current:
      walked > shipped
        ? curveThrough([afterShipped, ...points.slice(shipped + 1, walked + 1)])
        : '',
    ahead: curveThrough([afterWalked, ...points.slice(walked + 1), vanish]),
  };
};

export interface Ridge {
  /** Closed path, crest line down to the foot of the scroll. */
  d: string;
  /** Gradient stops, crest first. */
  from: string;
  to: string;
  opacity: number;
}

/** One jagged crest, drawn in straight segments so it reads as rock rather than hills. */
const crest = (height: number, baseY: number, amplitude: number, seed: number): string => {
  const step = 4;
  let d = `M -4 ${height + 4}`;
  for (let x = -4; x <= 104; x += step) {
    const i = x / step;
    // Two octaves: a broad ridge line with sharper teeth riding on top of it.
    const broad = Math.sin(x * 0.055 + seed) * amplitude;
    const teeth = (hash(i, seed) - 0.5) * amplitude * 0.85;
    d += ` L ${x} ${(baseY + broad + teeth).toFixed(1)}`;
  }
  return `${d} L 104 ${height + 4} Z`;
};

/** Blend two hex colours, t running 0 (all `a`) to 1 (all `b`). */
const mix = (a: string, b: string, t: number): string => {
  const parse = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
  };
  const [ar, ag, ab] = parse(a);
  const [br, bg, bb] = parse(b);
  const channel = (from: number, to: number) =>
    Math.round(from + (to - from) * t)
      .toString(16)
      .padStart(2, '0');
  return `#${channel(ar, br)}${channel(ag, bg)}${channel(ab, bb)}`;
};

/** Vertical gap between ridge crests. */
const RIDGE_SPACING = 560;

/**
 * How far below the summit the air clears.
 *
 * Ridge colour and opacity are driven by absolute distance from the top of the climb,
 * never by a fraction of the total height. That is what keeps the picture stable as the
 * shipped list grows: a fraction would stretch the same three ranges over an ever taller
 * canvas until the mountain flattened into stripes, whereas a fixed depth means new
 * history simply extends the warm, clear lower slopes.
 */
const CLEAR_DEPTH = 1700;

/** Ink-wash ranges, back to front, one every `RIDGE_SPACING` down the whole climb. */
export const ridges = (height: number): Ridge[] => {
  const count = Math.max(2, Math.ceil(height / RIDGE_SPACING) + 1);

  return Array.from({ length: count }, (_, k) => {
    const baseY = TOP_PAD * 0.55 + k * RIDGE_SPACING;
    // 0 at the misty summit, 1 once the air is clear. Everything below that depth shares
    // one warm tone, so an entry added years apart still sits in the same weather.
    const depth = Math.min(1, baseY / CLEAR_DEPTH);
    return {
      d: crest(height, baseY, 38 + hash(k, 21) * 48, k * 3 + 1),
      from: mix('#61748a', '#3b332a', depth),
      to: mix('#2b3644', '#131108', depth),
      opacity: 0.42 + depth * 0.5,
    };
  });
};

/**
 * The vertical wash behind the ranges, as a CSS gradient over the full scroll content.
 *
 * The end zones are sized in pixels and the middle is pinned with `calc(100% - …)`, so a
 * long history lengthens the settled middle rather than stretching the cold summit and
 * the warm foot away from their ends. It has to sit on the content box: a background on
 * the scrolling container is fixed to the visible frame and would not track the climb at
 * all.
 */
export const ascentWash = (): string => {
  const summit = 340;
  const foot = 300;
  const fade = 420;
  return (
    `linear-gradient(to bottom,` +
    ` #0e1521 0px,` +
    ` #131a26 ${summit}px,` +
    ` #1a1b19 ${summit + fade}px,` +
    ` #1a1b19 calc(100% - ${foot + fade}px),` +
    ` #241d13 calc(100% - ${foot}px),` +
    ` #2c2214 100%)`
  );
};
