import type { ArenaPoint } from './motion';

/** A shield stays on its owner's side of the gap, even at contact distance. */
export function shieldBuffPlacement(
  owner: ArenaPoint,
  opponent: ArenaPoint | undefined,
  footprint: { width: number; height: number },
  facing: number,
  scale = 1,
) {
  const dx = opponent ? opponent.x - owner.x : facing;
  const dy = opponent ? opponent.y - owner.y : 0;
  const distance = Math.hypot(dx, dy);
  const direction = distance > 0 ? { x: dx / distance, y: dy / distance } : { x: facing, y: 0 };
  const reach = Math.min(footprint.width * 0.7, opponent ? distance * 0.4 : Infinity);
  const groundY = owner.y + direction.y * reach;
  const height = footprint.height * 1.05 * scale;
  return {
    x: owner.x + direction.x * reach,
    y: groundY - footprint.height * 0.5,
    width: Math.max(footprint.width * 0.8, footprint.height * 0.35) * scale,
    height,
    angle: Math.atan2(direction.y, Math.abs(direction.x)) * 0.15,
    front: groundY >= owner.y,
    groundY,
  };
}
