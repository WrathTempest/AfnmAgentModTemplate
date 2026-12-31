import type { VfxSprite, VfxProjectileMovement } from '../../../types/vfx';
import type { ActionChoreography, VfxPoint } from './choreographyMotion';
import { fallingVolleyPoint } from './choreographyMotion';
import { linearMovement } from '../../../data/vfx/movement/linear';
import { signatureFlight } from './signatureMotion';
export function projectileMovement(material: VfxSprite): VfxProjectileMovement {
  return material.movement ?? linearMovement;
}
export function projectileTrail(material: VfxSprite): VfxSprite | undefined {
  return material.trail;
}
export const projectileSeed = (seed: number, index: number) => {
  let h = Math.imul(seed ^ Math.imul(index + 1, 374761393), 668265263);
  h = (h ^ (h >>> 13)) >>> 0;
  return h / 4294967296;
};
const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function isProjectileDelivery(delivery: ActionChoreography['delivery']): boolean {
  return (
    delivery === 'arc-volley' ||
    delivery === 'rain' ||
    delivery === 'orbit-dive' ||
    delivery === 'converge'
  );
}

/** Keep an impact readable even when flight is accelerated by combat speed. */
export function projectileImpactDuration(tempo = 1): number {
  return Math.max(0.36, 0.12 / tempo);
}

/** Real seconds, including the complete contact animation after arrival. */
export function choreographyDuration(c: ActionChoreography, tempo: number): number {
  return Math.max(
    c.duration * tempo,
    isProjectileDelivery(c.delivery) && c.material
      ? (c.charge + c.travel + projectileImpactDuration(tempo)) * tempo
      : 0,
  );
}

export function projectileCount(
  c: ActionChoreography,
  movement: VfxProjectileMovement,
  accent: boolean,
  density = 1,
) {
  const count =
    movement.countMultiplier !== 1
      ? Math.max(movement.minimumCount ?? 1, c.count * movement.countMultiplier)
      : c.delivery === 'rain'
        ? Math.min(5, c.count)
        : c.count;
  const detailedCount = accent ? Math.min(count, Math.max(2, Math.ceil(count * 0.6))) : count;
  return Math.max(1, Math.ceil(detailedCount * density));
}

/** Launches stagger, but their flight windows close at the actual release's impact time. */
export function projectileProgress(
  c: ActionChoreography,
  index: number,
  count: number,
  age: number,
) {
  const spread = Math.min(0.14, c.travel * 0.22);
  const departure = (index / Math.max(1, count - 1)) * spread;
  return (age - c.charge - departure) / Math.max(0.12, c.travel - departure);
}

/** Separate contact lanes remain inside the recipient's body instead of collapsing into one white knot. */
export function projectileEndpoint(
  c: ActionChoreography,
  target: VfxPoint,
  index: number,
  count: number,
): VfxPoint {
  if (c.delivery === 'rain')
    return {
      x: target.x + (projectileSeed(c.seed, index + 73) - 0.5) * 24,
      y: target.y + (projectileSeed(c.seed, index + 60) - 0.5) * 24,
    };
  const lane = index / Math.max(1, count - 1) - 0.5;
  return {
    x: target.x,
    y: target.y + lane * Math.min(48, count * 8),
  };
}

export function projectilePoint(
  movement: VfxProjectileMovement,
  c: ActionChoreography,
  source: VfxPoint,
  target: VfxPoint,
  progress: number,
  index: number,
  count: number,
): VfxPoint {
  const p = c.punch ? signatureFlight(progress, c.punch) : clamp(progress),
    dx = target.x - source.x,
    dy = target.y - source.y;
  const length = Math.hypot(dx, dy) || 1;
  const seed = projectileSeed(c.seed, index);
  if (c.delivery === 'rain') {
    // A lob keeps its silhouette close enough to the fight to read. No giant fixed-height loop.
    return fallingVolleyPoint(
      source,
      target,
      p,
      Math.min(95, Math.max(24, length * 0.22)) * (0.65 + seed * 0.9),
    );
  }
  const theta = (index / Math.max(1, count)) * Math.PI * 2;
  if (c.punch && (c.delivery === 'converge' || c.delivery === 'orbit-dive')) {
    const lane = (seed - 0.5) * 65;
    const sweep = p === 0 || p === 1 ? 0 : Math.sin(p * Math.PI) * lane;
    return {
      x: source.x + dx * p - (dy / length) * sweep,
      y: source.y + dy * p + (dx / length) * sweep,
    };
  }
  if (c.delivery === 'converge') {
    const radius = Math.min(54, 24 + length * 0.08);
    const ring = {
      x: target.x + Math.cos(theta) * radius,
      y: target.y + Math.sin(theta) * radius * 0.65,
    };
    if (p < 0.58) {
      const t = p / 0.58;
      return { x: source.x + (ring.x - source.x) * t, y: source.y + (ring.y - source.y) * t };
    }
    if (p < 0.68) return ring;
    const t = ((p - 0.68) / 0.32) ** 2;
    return { x: ring.x + (target.x - ring.x) * t, y: ring.y + (target.y - ring.y) * t };
  }
  if (c.delivery === 'orbit-dive') {
    const formation = Math.min(0.28, (c.formation ?? 0.2) / c.travel);
    const spin = theta + Math.min(p / formation, 1) * 1.4;
    const origin = { x: source.x + Math.cos(spin) * 20, y: source.y + Math.sin(spin) * 14 };
    if (p < formation) return origin;
    const t = ((p - formation) / (1 - formation)) ** 1.2;
    const lane = (index / Math.max(1, count - 1) - 0.5) * 140;
    const sway = Math.sin(t * Math.PI) * lane;
    return {
      x: origin.x + (target.x - origin.x) * t - (dy / length) * sway,
      y: origin.y + (target.y - origin.y) * t + (dx / length) * sway,
    };
  }
  const t = (1 - movement.acceleration) * p ** movement.power + movement.acceleration * p * p;
  const lane =
    movement.spread === 0
      ? 0
      : (index / Math.max(1, count - 1) - 0.5) * movement.spread + (seed - 0.5) * 12;
  const flutter = Math.sin(p * movement.flutterSpeed + index) * movement.flutter;
  const sway = Math.sin(p * Math.PI) * (lane + flutter);
  return {
    x: source.x + dx * t - (dy / length) * sway,
    y: source.y + dy * t + (dx / length) * sway,
  };
}

export function projectileSize(movement: VfxProjectileMovement, strength: number): number {
  return movement.size + strength * movement.sizePerStrength;
}
