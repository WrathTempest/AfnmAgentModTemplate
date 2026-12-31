// Pure derivation of the top-8 final standings: which fighter lands in each placement
// slot, and the world-space geometry of the standings bar. No React, no side effects.
import type { TournamentMatch, TournamentRound } from '../../types/tournament';
import type { BracketLayout, Vec2 } from './bracketLayout';
import type { FighterRef, Side } from './bracketTypes';

/** World-space geometry of the standings bar plus its standing-slot points. Only the podium
 *  ranks have a slot; ranks 4-8 are listed on banners and never stand, so theirs is null. */
export interface BarLayout {
  x: number;
  y: number;
  width: number;
  height: number;
  slots: (Vec2 | null)[];
}

// ===========================================================================
// LAYOUT TUNING. Everything about where the standings sit is in this block.
//
//   cx / w      fractions of the standings area's width (0 = left, 1 = right)
//   y / floor   world units down from the area's top edge
// ===========================================================================

/** Where the whole standings area is drawn and how big it is, in world units.
 *
 *  It sits after the final column: clear of that column's right edge by `gap`, and centred on
 *  the final match, with `dy` nudging it down (negative lifts it).
 *
 *  `width` is what every cx/w fraction below is measured against, so changing it rescales the
 *  whole interior rather than moving it. `height` is the box the ceremony camera frames, so
 *  slack left at the bottom pushes the standings up the screen. */
export const STANDINGS_AREA = { gap: 380, dy: 0, width: 1664, height: 1200 };

/** Ranks 1-3: horizontal centre, width, and vertical nudge of each podium. Height follows from
 *  the art's own aspect ratio, so widening a podium makes it taller too. `y` shifts that one
 *  podium off the shared floor line, in world units: positive sinks it, negative lifts it. Use it
 *  to step 2nd and 3rd down below the champion. Everything the podium carries (fighter, rank
 *  plate, prizes, name plate) moves with it. */
const PODIUM: Record<number, { cx: number; w: number; y: number }> = {
  1: { cx: 0.5, w: 0.3, y: 0 },
  2: { cx: 0.25, w: 0.2, y: -100 },
  3: { cx: 0.75, w: 0.2, y: -100 },
};
/** The line all three podiums stand on, before their own `y` nudge. Raising it lifts the whole
 *  podium row together; because the podiums are bottom-aligned to it, the champion's extra
 *  height rises rather than sinking. */
const PODIUM_FLOOR = 700;

// --- Landmarks inside the podium art (assets/ui/podium.png) -----------------
// All fractions of the podium's OWN size, measured off the drawing: a framed
// back-board over a cabinet with two shelves and a base. Nudge these to align
// the fighter and the prizes to the artwork; they do not move the podium
// itself, only what sits on it.

/** The art's aspect ratio. Change only if the image is redrawn at a new shape. */
export const PODIUM_ART_RATIO = 838 / 987;
/** Height of the cabinet's top deck: where a fighter's feet rest. Lower = fighter sits lower. */
export const PODIUM_FEET_Y = 0.61;
/** The two shelf cavities the prizes are laid into: top of each, and its height. */
export const PODIUM_SHELVES = [
  { y: 0.68, h: 0.108 },
  { y: 0.83, h: 0.104 },
];
/** How far the shelf interior is inset from the podium's outer edges. */
export const PODIUM_SHELF_INSET = 0.13;
/** Height of the rank plate on the board's top rail. */
export const PODIUM_RANK_Y = -0.02;

/** How big each placing's reward chips are drawn, in world units, per rank. Raise rank 1 on its
 *  own to enlarge only the champion's haul. Bear in mind the shelf a chip has to fit inside:
 *  a podium's two shelf cavities are sized by PODIUM_SHELVES, and a plaque's face by its `h`
 *  in PYRAMID, so a size past those will overhang the woodwork. */
export const PRIZE_CHIP_SIZE: Record<number, number> = {
  1: 65,
  2: 45,
  3: 45,
  4: 50,
  5: 50,
  6: 50,
  7: 50,
  8: 50,
};

/** How big the fighters standing on the podium are drawn, as a multiplier on CHIP_HEIGHT
 *  (230). This is standings-only: raising it fills the podium art without touching the size
 *  of the fighters up in the bracket. Per rank, so the champion can loom over the other two. */
export const PODIUM_FIGHTER_SCALE: Record<number, number> = {
  1: 1.4,
  2: 0.75,
  3: 0.75,
};

// --- Ranks 4-8: the descending pyramid --------------------------------------

/** Position and size of each plaque. `cx` and `w` are fractions of the bar's width, so a plaque
 *  keeps its proportions as the bar stretches; `y` (its top edge) and `h` are world units from
 *  the bar's top. Sizes are per rank, so the near-misses can be drawn larger than the tail. Rows
 *  must stay far enough apart horizontally that neighbours miss. */
const PYRAMID: Record<number, { cx: number; y: number; w: number; h: number }> = {
  4: { cx: 0.2, y: 670, w: 0.23, h: 100 },
  5: { cx: 0.8, y: 670, w: 0.23, h: 100 },
  6: { cx: 0.35, y: 810, w: 0.23, h: 100 },
  7: { cx: 0.65, y: 810, w: 0.23, h: 100 },
  8: { cx: 0.5, y: 950, w: 0.23, h: 100 },
};

/** Filigree size on a plaque's corners. Smaller than a round panel's, since a plaque is a
 *  fraction of the height and full-size corners would meet across it. */
export const PLAQUE_CORNER_SIZE = 30;

// --- Rank and name plates ---------------------------------------------------
// `w` is a fraction of the podium/plaque width, `h` is world units, and `max` caps
// the width so a plate never grows silly on a wide bar.

/** Rank banner on a podium. `y` is a fraction of the podium's height from its top. */
export const PODIUM_RANK_PLATE = { y: PODIUM_RANK_Y, w: 0.6, h: 50, hChampion: 58, max: 280 };
/** Name plate under a podium. `offset` is world units below the podium floor line. */
export const PODIUM_NAME_PLATE = { offset: -20, w: 0.8, h: 48, max: 290 };
/** Rank banner on a plaque. `offset` is world units from the plaque's top; negative sits it
 *  above the plaque, straddling the edge. */
export const PLAQUE_RANK_PLATE = { offset: -20, w: 0.94, h: 42, max: 210 };
/** Name plate on a plaque. `offset` is world units from the plaque's BOTTOM edge, so it keeps
 *  its footing when a plaque's height changes; negative lifts it up onto the face. */
export const PLAQUE_NAME_PLATE = { offset: -15, w: 0.94, h: 40, max: 290 };

/** One placing's furniture, in coordinates relative to the bar's own top-left corner. */
export interface StandingCell {
  rank: number;
  /** True for ranks 1-3, who stand on a podium. */
  podium: boolean;
  /** Where this placing's fighter stands. Only meaningful on the podium. */
  fighterCx: number;
  feetY: number;
  /** The back-board (podium) or plaque (pyramid) outline. */
  panelX: number;
  panelY: number;
  panelW: number;
  panelH: number;
  /** The stand under a podium fighter, oversailing the board; zero-height for the plaques. */
  standX: number;
  standW: number;
  standY: number;
  standH: number;
  /** Where the rank plate, prizes and name plate sit. */
  rankY: number;
  shelfY: number;
  nameY: number;
}

/**
 * Geometry for a standings slot. Shared by the layout math and the render so both agree on
 * where a fighter stands.
 */
export const standingCell = (i: number, width: number): StandingCell => {
  const rank = 8 - i; // slot 7 -> rank 1

  if (rank <= 3) {
    const p = PODIUM[rank];
    const cx = p.cx * width;
    const panelW = p.w * width;
    const panelH = panelW / PODIUM_ART_RATIO;
    const floor = PODIUM_FLOOR + p.y;
    const panelY = floor - panelH;
    return {
      rank,
      podium: true,
      fighterCx: cx,
      feetY: panelY + panelH * PODIUM_FEET_Y,
      panelX: cx - panelW / 2,
      panelY,
      panelW,
      panelH,
      standX: cx - panelW / 2,
      standW: panelW,
      standY: panelY,
      standH: panelH,
      rankY: panelY + panelH * PODIUM_RANK_PLATE.y,
      shelfY: panelY + panelH * PODIUM_SHELVES[0].y,
      nameY: floor + PODIUM_NAME_PLATE.offset,
    };
  }

  const p = PYRAMID[rank];
  const panelW = p.w * width;
  const cx = p.cx * width;
  return {
    rank,
    podium: false,
    fighterCx: cx,
    feetY: p.y,
    panelX: cx - panelW / 2,
    panelY: p.y,
    panelW,
    panelH: p.h,
    standX: cx - panelW / 2,
    standW: panelW,
    standY: p.y,
    standH: 0,
    rankY: p.y + PLAQUE_RANK_PLATE.offset,
    // The prizes sit at the plaque's middle. The rank and name plates each eat the same
    // amount off the top and bottom edges, so the plaque's centre is the free space's centre.
    shelfY: p.y + p.h / 2,
    nameY: p.y + p.h + PLAQUE_NAME_PLATE.offset,
  };
};

/**
 * The eight placement slots, ordered right-to-left so 1st sits nearest the final
 * (rightmost): slot 7 = champion (1st), 6 = final loser (2nd), 5/4 = semifinal losers
 * (3rd/4th), 3-0 = quarterfinal losers (5th-8th).
 */
export function computePlacements(
  allLiveRounds: TournamentRound[],
  finalRoundIdx: number,
  sideFighter: (m: TournamentMatch, side: Side) => FighterRef | null,
  thirdPlaceRound?: TournamentRound,
  randomThirdPlace = false,
): (FighterRef | null)[] {
  const slots: (FighterRef | null)[] = Array(8).fill(null);
  const loser = (m: TournamentMatch): FighterRef | null =>
    m.victor == null ? null : sideFighter(m, m.victor === 'first' ? 'second' : 'first');

  const fin = allLiveRounds[finalRoundIdx]?.matches[0];
  if (fin?.victor != null) {
    slots[7] = sideFighter(fin, fin.victor);
    slots[6] = loser(fin);
  }
  // Same-round losers are all tied, so assign them worst-rank-first (lowest slot
  // index) in match-resolution order. Matches resolve in index order and each loser
  // flies down as its match settles, so this makes the bar fill contiguously from the
  // bottom rank upward with no transient gap (first semifinal loser -> Rank 4, second
  // -> Rank 3; quarterfinal losers -> Rank 8, 7, 6, 5 in turn).
  const sf = allLiveRounds[finalRoundIdx - 1];
  if (sf)
    sf.matches.forEach((m, mi) => {
      if (mi < 2) slots[4 + mi] = loser(m);
    });
  const qf = allLiveRounds[finalRoundIdx - 2];
  if (qf)
    qf.matches.forEach((m, mi) => {
      if (mi < 4) slots[mi] = loser(m);
    });
  if (randomThirdPlace) {
    const thirdPlace = thirdPlaceRound?.matches[0];
    if (thirdPlace?.victor) {
      slots[5] = sideFighter(thirdPlace, thirdPlace.victor);
      slots[4] = loser(thirdPlace);
    }
  }
  return slots;
}

/**
 * Where the standings area sits in the world, and where each podium fighter stands inside it.
 * The area is placed after the final column and centred on the final match; see
 * {@link STANDINGS_AREA} for that placement and {@link standingCell} for the interior.
 * Null for a bracket too small to have a top eight.
 */
export function computeBarLayout(layout: BracketLayout, finalRoundIdx: number): BarLayout | null {
  // A top eight needs a quarterfinal to lose in, so at least three rounds.
  if (finalRoundIdx < 2) return null;
  const fin = layout.rounds[finalRoundIdx];
  if (!fin) return null;

  const { gap, dy, width, height } = STANDINGS_AREA;
  const x = fin.bounds.x + fin.bounds.w + gap;
  const y = fin.bounds.y + fin.bounds.h / 2 - height / 2 + dy;

  // Only the podium ranks have somewhere to stand; 4-8 are listed on plaques.
  const slots: (Vec2 | null)[] = Array.from({ length: 8 }, (_, i) => {
    const cell = standingCell(i, width);
    return cell.podium ? { x: x + cell.fighterCx, y: y + cell.feetY } : null;
  });

  return { x, y, width, height, slots };
}
