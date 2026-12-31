/**
 * Decide whether a canvas backing store should be resized to a newly-observed
 * device-pixel size.
 *
 * Assigning to canvas.width/height clears the canvas even when the assigned
 * value is identical to the current one. AvatarCanvas reassigns these in its
 * ResizeObserver and then relies on the renderer's resize() to repaint, but
 * resize() does nothing when the dimensions are unchanged. Reassigning on an
 * unchanged size therefore wipes an already-rendered frame and never repaints
 * it, leaving the avatar blank. Only resize when the size has actually changed.
 */
export function shouldResizeCanvas(
  currentW: number,
  currentH: number,
  newW: number,
  newH: number,
): boolean {
  if (newW <= 0 || newH <= 0) return false;
  return newW !== currentW || newH !== currentH;
}
