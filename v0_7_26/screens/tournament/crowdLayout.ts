import {
  maleFighterSprites,
  femaleFighterSprites,
} from '../../data/tournament/genericFighterSprites';

/**
 * Where the crowd stands: the two rows of spectators the arena screens are framed by,
 * laid out once and held for the life of the screen.
 *
 * A spectator carries a `head` as well as a `bottom`, because everything the crowd says
 * hangs off the top of them: emote glyphs pop above the head, chatter bubbles float just
 * under it. Both anchors have to move together, so the lift is folded into the row base
 * here rather than applied to the sprites afterwards.
 */

/* ---- Tunables (edit by eye) --------------------------------------------- */
const FRONT_COUNT = 13; // spectators in the near row
const BACK_COUNT = 12; // spectators in the far row
const FRONT_H: [number, number] = [312, 362]; // near sprite height range (px)
const BACK_H: [number, number] = [236, 272]; // far sprite height range (px)
const FRONT_BOTTOM = -215; // near row: how far the legs sink below the screen
const BACK_BOTTOM = -96; // far row: heads sit higher, bodies shorter
const BACK_OPACITY = 0.86; // far row reads as haze (translucent black)

/** Every generic character, used as a silhouette. Both sexes, all variants. */
const SPRITES: string[] = [...maleFighterSprites, ...femaleFighterSprites].map((p) => p.image);

export interface Spectator {
  src: string;
  leftPct: number;
  h: number;
  flip: boolean;
  bottom: number;
  opacity: number;
  head: number; // px above the container bottom where the head sits (for emote/chatter anchors)
  breath: { dur: number; delay: number };
}

/** Deterministic RNG (mulberry32) so the crowd never reshuffles between renders. */
export const makeRng = (seed: number) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const buildRow = (
  seed: number,
  count: number,
  [hMin, hMax]: [number, number],
  bottomBase: number,
  opacity: number,
): Spectator[] => {
  const rng = makeRng(seed);
  const order = SPRITES.map((s) => ({ s, k: rng() }))
    .sort((a, b) => a.k - b.k)
    .map((o) => o.s);
  const out: Spectator[] = [];
  for (let i = 0; i < count; i++) {
    const h = hMin + rng() * (hMax - hMin);
    const bottom = bottomBase - rng() * 22;
    out.push({
      src: order[i % order.length],
      leftPct: ((i + 0.5) / count) * 100 + (rng() - 0.5) * (70 / count),
      h,
      flip: rng() < 0.5,
      bottom,
      opacity,
      head: h + bottom,
      breath: { dur: 5.5 + rng() * 2.6, delay: -rng() * 8 },
    });
  }
  return out;
};

/**
 * Far row first (drawn under), near row last (drawn on top). `offset` lifts the whole
 * crowd up the screen, heads included. The far row sinks the least, so it is what caps
 * how far the crowd can be lifted before feet float above the bottom edge.
 */
export const buildCrowd = (offset = 0): Spectator[] => [
  ...buildRow(24, BACK_COUNT, BACK_H, BACK_BOTTOM + offset, BACK_OPACITY),
  ...buildRow(451, FRONT_COUNT, FRONT_H, FRONT_BOTTOM + offset, 1),
];
