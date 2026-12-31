export const LOOT_SPRITE_SIZE = 22;
export const LOOT_QI_SIZE = 8;

interface Point {
  x: number;
  y: number;
}

export function lootGroundPosition(
  bounds: Pick<DOMRect, 'left' | 'width' | 'bottom'> | undefined,
  fallback: Point,
): Point {
  return bounds ? { x: bounds.left + bounds.width / 2, y: bounds.bottom } : fallback;
}

/** A small ground scatter at the killing blow, independent of enemy height. */
export function lootFlightGeometry(
  from: Point,
  index: number,
  count: number,
  scale: number,
  random: () => number = Math.random,
) {
  const angle = (Math.PI * 2 * index) / Math.max(1, count) + (random() - 0.5) * 0.6;
  const distance = (14 + random() * 22) * scale;
  const land = {
    x: from.x + Math.cos(angle) * distance + (random() - 0.5) * 12 * scale,
    y: from.y + (random() - 0.5) * 12 * scale,
  };
  const control = { x: (from.x + land.x) / 2, y: from.y - (24 + random() * 22) * scale };
  return { land, control };
}
