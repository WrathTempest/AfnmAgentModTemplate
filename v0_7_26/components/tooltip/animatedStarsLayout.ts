/**
 * Pure layout math for {@link AnimatedStars}.
 *
 * The component renders MUI `<Star>` icons whose physical size is governed by
 * `fontSize` (resolved relative to the parent's font size), but the rendered
 * icons overlap horizontally and vertically to form a compact band. The
 * container that holds them has to be sized to match the actual rendered
 * footprint, otherwise the icons spill out of the surrounding tooltip's
 * `overflow: hidden` clip, see issue #8095.
 *
 * The band's width is driven by the cap (issue #10293): the cap directly
 * determines how many stars sit on the first row, and the container is sized
 * to fit that row. This keeps the sublime-quality readout compact and
 * scannable, and lets the component skip a separate `maxWidth` knob.
 *
 * Keeping this in a pure module lets us unit-test the geometry without
 * mounting React, and lets the component derive its footprint from the same
 * source of truth as the rendered font size.
 */

/**
 * Resolve a CSS `font-size` value (e.g. `"200%"`, `"1.5rem"`, `"24px"`,
 * `number`) to a concrete pixel size given the parent element's font size in
 * pixels.
 *
 * Supports the subset of values the codebase actually uses on `AnimatedStars`
 * and its callers. Anything unrecognised falls back to the parent font size.
 */
export const resolveFontSizePx = (value: string | number, parentFontSizePx: number): number => {
  if (typeof value === 'number') {
    return value;
  }

  const trimmed = value.trim();
  if (trimmed.endsWith('%')) {
    const pct = parseFloat(trimmed.slice(0, -1));
    if (Number.isFinite(pct)) {
      return (pct / 100) * parentFontSizePx;
    }
  } else if (trimmed.endsWith('rem')) {
    const rem = parseFloat(trimmed.slice(0, -3));
    if (Number.isFinite(rem)) {
      return rem * parentFontSizePx;
    }
  } else if (trimmed.endsWith('em')) {
    const em = parseFloat(trimmed.slice(0, -2));
    if (Number.isFinite(em)) {
      return em * parentFontSizePx;
    }
  } else if (trimmed.endsWith('px')) {
    const px = parseFloat(trimmed.slice(0, -2));
    if (Number.isFinite(px)) {
      return px;
    }
  } else {
    const n = parseFloat(trimmed);
    if (Number.isFinite(n)) {
      return n;
    }
  }

  return parentFontSizePx;
};

export interface AnimatedStarsLayout {
  /** Pixel width of each individual rendered star icon. */
  starSizePx: number;
  /** Horizontal step (px) between successive stars in a row. */
  overlapPx: number;
  /** Vertical step (px) between successive rows. */
  rowStepPx: number;
  /** Maximum number of stars that fit in a single row, driven by the cap. */
  maxPerRow: number;
  /** Number of rows needed to lay out `count` stars. */
  numRows: number;
  /** Final container width in pixels, matching the cap-based row width. */
  usedWidthPx: number;
  /** Final container height in pixels. */
  totalHeightPx: number;
}

export interface AnimatedStarsLayoutInput {
  /** Total number of stars (regular + potential). */
  count: number;
  /** Rendered size of a single star icon in pixels. */
  starSizePx: number;
  /**
   * Fraction of each star's footprint the next star overlaps by, on the same
   * row (0..1). 0.5 by default, half-overlap, matching the existing visuals.
   */
  horizontalOverlapFraction?: number;
  /** Fraction of each star's footprint successive rows overlap by (0..1). */
  verticalOverlapFraction?: number;
  /**
   * Upper bound on how many stars may sit on a single row. The cap also sets
   * the control's rendered width: the container is sized to fit exactly
   * `cap` stars, so the band is always compact regardless of how many stars
   * are present.
   */
  maxStarsPerRowCap?: number;
}

export const computeAnimatedStarsLayout = ({
  count,
  starSizePx,
  horizontalOverlapFraction = 0.5,
  verticalOverlapFraction = 0.5,
  maxStarsPerRowCap = 9,
}: AnimatedStarsLayoutInput): AnimatedStarsLayout => {
  const safeCount = Math.max(0, Math.floor(count));
  const safeStarSize = Math.max(0, starSizePx);
  const safeCap = Math.max(1, Math.floor(maxStarsPerRowCap));

  const overlapPx = safeStarSize * horizontalOverlapFraction;
  const rowStepPx = safeStarSize * verticalOverlapFraction;

  // The cap is the only width determinant: the first row holds up to
  // `safeCap` stars and the container is sized to fit that row.
  const maxPerRow = safeCount === 0
    ? 0
    : Math.max(1, Math.min(safeCount, safeCap));
  const numRows = safeCount === 0 ? 0 : Math.ceil(safeCount / maxPerRow);

  const usedWidthPx = safeCount === 0
    ? 0
    : (maxPerRow <= 1
      ? safeStarSize
      : (maxPerRow - 1) * overlapPx + safeStarSize);
  const totalHeightPx = safeCount === 0
    ? 0
    : (numRows <= 1
      ? safeStarSize
      : (numRows - 1) * rowStepPx + safeStarSize);

  return {
    starSizePx: safeStarSize,
    overlapPx,
    rowStepPx,
    maxPerRow,
    numRows,
    usedWidthPx,
    totalHeightPx,
  };
};