/**
 * Where a spectator's chatter bubble is allowed to sit.
 *
 * The crowd flanks whatever UI the screen has cleared a gap for, but a bubble is centred on the
 * spectator who speaks it and is far wider than they are, so a spectator standing right at the
 * edge of the crowd throws a bubble straight across the action bar. Bubbles are therefore kept
 * a bubble's width inside the band their speaker stands in, and a band with no room for one is
 * simply not spoken from.
 */

/** Half the widest bubble, as a share of the screen width. */
export const BUBBLE_HALF_PCT = 10;

export const chatterXPct = (
  spectatorX: number,
  gap: { from: number; to: number } | undefined,
  /** Where the usable area ends, short of the announcer when there is one. */
  rightEdge: number,
): number | undefined => {
  const inLeftBand = gap !== undefined && spectatorX <= gap.from;
  const start = gap !== undefined && !inLeftBand ? gap.to : 0;
  const end = inLeftBand ? Math.min(gap.from, rightEdge) : rightEdge;
  const lo = start + BUBBLE_HALF_PCT;
  const hi = end - BUBBLE_HALF_PCT;
  if (hi < lo) return undefined;
  return Math.min(hi, Math.max(lo, spectatorX));
};
