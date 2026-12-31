/**
 * Placement maths for the tooltip layout, extracted as pure functions so they
 * can be unit tested without the DOM.
 */

/**
 * Default (below-anchor) vertical placement for a single tooltip column. The
 * column's top edge anchors to the anchor's top and grows downward, shifting up
 * above the anchor when it would run off the bottom of the viewport.
 */
export interface TooltipColumnTopParams {
  /** Anchor rect top in viewport coords, or the cursor y when there is no anchor. */
  anchorTop: number;
  /** Measured height of the column's content. */
  contentH: number;
  /** Viewport height (window.innerHeight). */
  viewportH: number;
}

export function computeTooltipColumnTop({
  anchorTop,
  contentH,
  viewportH,
}: TooltipColumnTopParams): number {
  if (anchorTop + contentH <= viewportH) return Math.max(0, anchorTop);
  if (contentH <= anchorTop) return anchorTop - contentH;
  return Math.max(0, viewportH - contentH);
}

/** Align both columns to the edge of the visible layout nearest the pointer. */
export function computeTooltipColumnTops({
  anchorTop,
  mouseY,
  mainContentH,
  auxContentH,
  viewportH,
  placementTop,
}: {
  anchorTop: number;
  mouseY: number;
  mainContentH: number;
  auxContentH: number;
  viewportH: number;
  placementTop?: number;
}) {
  const contentH = Math.max(mainContentH, auxContentH);
  const top = placementTop ?? computeTooltipColumnTop({ anchorTop, contentH, viewportH });
  const bottom = Math.min(top + contentH, viewportH);
  if (mouseY <= (top + bottom) / 2) return { mainTop: top, auxTop: top };
  return {
    mainTop: Math.max(top, bottom - mainContentH),
    auxTop: Math.max(top, bottom - auxContentH),
  };
}

/**
 * `placement: 'avoid'` positions the tooltip so it never covers its anchor
 * element. The side (above / below / left / right) is chosen by picking the
 * free region around the anchor with the largest potential area that can fit
 * the content, falling back to the next-largest side, and finally to the
 * largest side clamped into the viewport when nothing fits outright.
 */
export type TooltipAvoidSide = 'above' | 'below' | 'left' | 'right';

export interface TooltipAvoidParams {
  /** Anchor rect in viewport coords. */
  anchorTop: number;
  anchorLeft: number;
  anchorWidth: number;
  anchorHeight: number;
  /** Measured size of the content being placed. */
  contentW: number;
  contentH: number;
  viewportW: number;
  viewportH: number;
  /** Gap kept between the content and the anchor. */
  gap: number;
}

export interface TooltipAvoidResult {
  side: TooltipAvoidSide;
  top: number;
  left: number;
}

export function computeTooltipAvoidPlacement({
  anchorTop,
  anchorLeft,
  anchorWidth,
  anchorHeight,
  contentW,
  contentH,
  viewportW,
  viewportH,
  gap,
}: TooltipAvoidParams): TooltipAvoidResult {
  const anchorRight = anchorLeft + anchorWidth;
  const anchorBottom = anchorTop + anchorHeight;
  const anchorCenterX = anchorLeft + anchorWidth / 2;
  const anchorCenterY = anchorTop + anchorHeight / 2;

  // Free space between the anchor edge and the matching viewport edge.
  const spaceAbove = Math.max(0, anchorTop);
  const spaceBelow = Math.max(0, viewportH - anchorBottom);
  const spaceLeft = Math.max(0, anchorLeft);
  const spaceRight = Math.max(0, viewportW - anchorRight);

  // Potential area of each free region: the full cross-axis extent of the
  // viewport times the space available on that side.
  const candidates: { side: TooltipAvoidSide; area: number; fits: boolean }[] = [
    { side: 'above', area: viewportW * spaceAbove, fits: contentH + gap <= spaceAbove },
    { side: 'below', area: viewportW * spaceBelow, fits: contentH + gap <= spaceBelow },
    { side: 'left', area: spaceLeft * viewportH, fits: contentW + gap <= spaceLeft },
    { side: 'right', area: spaceRight * viewportH, fits: contentW + gap <= spaceRight },
  ];

  // Largest-area side that fits; otherwise the largest-area side (clamped).
  const ordered = [...candidates].sort((a, b) => b.area - a.area);
  const chosen = ordered.find((c) => c.fits) ?? ordered[0];

  const clampX = (x: number) => Math.max(0, Math.min(x, viewportW - contentW));
  const clampY = (y: number) => Math.max(0, Math.min(y, viewportH - contentH));

  switch (chosen.side) {
    case 'above':
      return {
        side: 'above',
        left: clampX(anchorCenterX - contentW / 2),
        top: Math.max(0, anchorTop - gap - contentH),
      };
    case 'below':
      return {
        side: 'below',
        left: clampX(anchorCenterX - contentW / 2),
        top: clampY(anchorBottom + gap),
      };
    case 'left':
      return {
        side: 'left',
        top: clampY(anchorCenterY - contentH / 2),
        left: Math.max(0, anchorLeft - gap - contentW),
      };
    case 'right':
      return {
        side: 'right',
        top: clampY(anchorCenterY - contentH / 2),
        left: clampX(anchorRight + gap),
      };
  }
}
