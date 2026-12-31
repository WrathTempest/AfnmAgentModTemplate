// Pure geometry for the tournament bracket. No React, no side effects: given the
// number of matches in each round (real rounds followed by preview rounds), it
// returns the world-space position of every pedestal so the camera layer and the
// connection lines can be drawn from a single source of truth.
//
// Rounds march left to right along X. Within a round the matches are laid out as a
// vertically CENTERED block (not aligned to their parents), so a 64-fighter bracket
// stays compact instead of fanning ever wider. Each match owns three pedestals: the
// two paired fighters (left/right) and the winner slot offset to their right.

/** Diameter of a pedestal portrait disc, in world units. */
export const PEDESTAL_SIZE = 128;
/** Height of a standing fighter "chip" (standee), in world units. */
export const CHIP_HEIGHT = 230;

/** Vertical distance between the two paired pedestal centres. */
const PAIR_SEP = 230;
/** Vertical stride between successive matches in the first (widest) round. */
const MATCH_CELL = 540;
/** Horizontal offset of the winner slot from its pairing. */
const WINNER_DX = 380;
/** Horizontal distance between round columns. */
const ROUND_STRIDE = 1080;

export interface Vec2 {
  x: number;
  y: number;
}

export interface MatchLayout {
  roundIndex: number;
  matchIndex: number;
  /** Top paired pedestal centre. */
  left: Vec2;
  /** Bottom paired pedestal centre. */
  right: Vec2;
  /** Winner slot pedestal centre. */
  winner: Vec2;
  /** Point the camera settles on while playing this match. */
  focus: Vec2;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RoundLayout {
  roundIndex: number;
  matches: MatchLayout[];
  /** World-space box enclosing this round (pedestals + winner slot + label/name padding). */
  bounds: Rect;
}

export interface BracketLayout {
  rounds: RoundLayout[];
  width: number;
  height: number;
}

/**
 * Expands a first-round match count into the full sequence of round sizes, halving
 * (rounding up) until the single final match. Preview rounds beyond the live bracket
 * use the same progression so the future structure is drawn to completion.
 */
export function computeMatchCounts(firstRoundMatches: number): number[] {
  const counts: number[] = [];
  let c = Math.max(1, firstRoundMatches);
  for (;;) {
    counts.push(c);
    if (c <= 1) break;
    c = Math.ceil(c / 2);
  }
  return counts;
}

/** Builds the world-space layout for a bracket with the given per-round match counts. */
export function computeBracketLayout(matchCounts: number[]): BracketLayout {
  const totalHeight = (matchCounts[0] ?? 1) * MATCH_CELL;

  // Padding around a round's nodes: extra on top for the round label header, and a
  // little below for the fighter name captions.
  const PAD_X = 150;
  const PAD_TOP = 175;
  const PAD_BOTTOM = 100;

  const rounds: RoundLayout[] = matchCounts.map((count, r) => {
    const blockHeight = count * MATCH_CELL;
    const top = (totalHeight - blockHeight) / 2;
    const roundX = r * ROUND_STRIDE;

    const matches: MatchLayout[] = [];
    for (let m = 0; m < count; m++) {
      const cy = top + m * MATCH_CELL + MATCH_CELL / 2;
      matches.push({
        roundIndex: r,
        matchIndex: m,
        left: { x: roundX, y: cy - PAIR_SEP / 2 },
        right: { x: roundX, y: cy + PAIR_SEP / 2 },
        winner: { x: roundX + WINNER_DX, y: cy },
        focus: { x: roundX + WINNER_DX / 2, y: cy },
      });
    }

    const first = matches[0];
    const last = matches[count - 1];
    const minX = roundX - PEDESTAL_SIZE / 2;
    const maxX = roundX + WINNER_DX + PEDESTAL_SIZE / 2;
    const minY = first.left.y - PEDESTAL_SIZE / 2;
    const maxY = last.right.y + PEDESTAL_SIZE / 2;
    const bounds: Rect = {
      x: minX - PAD_X,
      y: minY - PAD_TOP,
      w: maxX - minX + PAD_X * 2,
      h: maxY - minY + PAD_TOP + PAD_BOTTOM,
    };

    return { roundIndex: r, matches, bounds };
  });

  const width = (matchCounts.length - 1) * ROUND_STRIDE + WINNER_DX + PEDESTAL_SIZE;
  return { rounds, width, height: totalHeight };
}

/** The round/match/side a match's winner feeds into in the next column. */
export function childSlot(matchIndex: number): { matchIndex: number; side: 'left' | 'right' } {
  return { matchIndex: Math.floor(matchIndex / 2), side: matchIndex % 2 === 0 ? 'left' : 'right' };
}
