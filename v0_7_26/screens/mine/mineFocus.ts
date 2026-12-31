import type { Point } from '../../types/mine';

export interface MineFocusRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Keep a focused node clear of map edges and measured HUD panels. All inputs
 * are local screen pixels. No pan is requested when the current position is
 * safe, or when the available viewport has no clear placement. */
export function mineFocusTarget(
  current: Point,
  radius: number,
  viewport: { width: number; height: number },
  occluders: readonly MineFocusRect[],
): Point | undefined {
  const { width, height } = viewport;
  if (width <= 0 || height <= 0) return undefined;
  const insetX = Math.min(width / 2, Math.max(48, radius)),
    insetY = Math.min(height / 2, Math.max(48, radius));
  // Leave room for the focused node's outline as well as the node itself.
  const clearance = Math.max(0, radius) + 4;
  const panels = occluders.filter(
    (rect) =>
      rect.right > rect.left &&
      rect.bottom > rect.top &&
      rect.right > 0 &&
      rect.bottom > 0 &&
      rect.left < width &&
      rect.top < height,
  );
  const clear = (point: Point): boolean =>
    point.x >= insetX &&
    point.x <= width - insetX &&
    point.y >= insetY &&
    point.y <= height - insetY &&
    panels.every((rect) => {
      const dx = Math.max(rect.left - point.x, 0, point.x - rect.right),
        dy = Math.max(rect.top - point.y, 0, point.y - rect.bottom);
      // The tolerance only avoids rejecting a calculated boundary due to
      // floating-point rounding. It is far below a screen pixel.
      return Math.hypot(dx, dy) + 1e-7 >= clearance;
    });
  if (clear(current)) return undefined;
  const centre = { x: width / 2, y: height / 2 };
  if (clear(centre)) return centre;

  const xs = new Set([insetX, width - insetX, centre.x]),
    ys = new Set([insetY, height - insetY, centre.y]);
  for (const rect of panels) {
    xs.add(Math.max(insetX, Math.min(width - insetX, rect.left - clearance)));
    xs.add(Math.max(insetX, Math.min(width - insetX, rect.right + clearance)));
    ys.add(Math.max(insetY, Math.min(height - insetY, rect.top - clearance)));
    ys.add(Math.max(insetY, Math.min(height - insetY, rect.bottom + clearance)));
  }
  let target: Point | undefined,
    bestDistance = Infinity;
  for (const x of xs)
    for (const y of ys) {
      const point = { x, y };
      const distance = (x - centre.x) ** 2 + (y - centre.y) ** 2;
      if (distance < bestDistance && clear(point)) {
        target = point;
        bestDistance = distance;
      }
    }
  return target;
}
