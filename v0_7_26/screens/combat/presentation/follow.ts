import type { ArenaPoint } from './motion';

/** Move toward the current assigned position. No stored path or delayed replay. */
export function moveTowards(
  point: ArenaPoint,
  target: ArenaPoint,
  speed: number,
  delta: number,
): ArenaPoint {
  const distance = Math.hypot(target.x - point.x, target.y - point.y);
  const step =
    distance > 0
      ? Math.min(1, (Math.max(0, speed) * Math.min(0.05, Math.max(0, delta))) / distance)
      : 0;
  return { x: point.x + (target.x - point.x) * step, y: point.y + (target.y - point.y) * step };
}

export class ArenaFollowers {
  private points = new Map<string, { point: ArenaPoint; time: number }>();

  sample(
    key: string,
    target: ArenaPoint,
    speed: number,
    time: number,
    initial = target,
  ): ArenaPoint {
    const previous = this.points.get(key);
    const point = previous
      ? moveTowards(previous.point, target, speed, time - previous.time)
      : { ...initial };
    this.points.set(key, { point, time });
    return point;
  }

  remove(key: string): void {
    this.points.delete(key);
  }
}
