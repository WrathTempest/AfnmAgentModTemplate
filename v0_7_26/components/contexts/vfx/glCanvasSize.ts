/**
 * Sizing rules shared by the master GL canvas and every effect's display canvas.
 *
 * Every effect renders through the one master canvas, which is capped at
 * MASTER_MAX_DIM on each axis. A display canvas larger than that cap can never
 * be filled: the viewport clamps to the master's bounds and the blit then reads
 * from outside the source image. It is also an enormous allocation (a 6931 x
 * 6931 backing store is ~192 MB), which is what pushes a GPU with limited
 * memory into failing the allocation outright rather than merely rendering
 * something wrong.
 */

// Hard cap on either master canvas dimension. The master is sized to the
// window, so on a 4K or ultrawide monitor this clamps the buffer to 4096 in
// each axis rather than letting DPR scaling push it arbitrarily large.
export const MASTER_MAX_DIM = 4096;

/** Highest device-pixel ratio an effect's display canvas is rendered at. */
export const MAX_DISPLAY_DPR = 2;

/**
 * Device pixels per CSS pixel to render a display canvas of the given CSS size
 * at. Normally the device pixel ratio (capped at MAX_DISPLAY_DPR), but scaled
 * down for canvases whose CSS size alone would overflow the master.
 */
export function displayPixelScale(cssWidth: number, cssHeight: number, dpr: number): number {
  const base = Math.min(Math.max(dpr > 0 ? dpr : 1, 1), MAX_DISPLAY_DPR);
  const longestSide = Math.max(cssWidth, cssHeight, 1);
  return Math.min(base, MASTER_MAX_DIM / longestSide);
}
