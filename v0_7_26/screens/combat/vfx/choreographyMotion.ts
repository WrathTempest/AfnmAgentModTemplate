import type { VfxAction, VfxCast, VfxDelivery, VfxScalar } from '../../../types/vfx';

export function isSelfVfxCast(cast: VfxCast): boolean {
  if (cast.recipient) return cast.recipient === 'self';
  const recipients = cast.targets?.length ? cast.targets : [{ x: cast.tx, y: cast.ty }];
  return recipients.every((recipient) => recipient.x === cast.x && recipient.y === cast.y);
}
export type ActionDelivery = VfxDelivery;
export type ChoreographyVariant = VfxAction;
export interface ActionChoreography extends Omit<
  VfxAction,
  'charge' | 'travel' | 'hold' | 'duration' | 'width' | 'count' | 'size' | 'impactSize'
> {
  seed: number;
  charge: number;
  travel: number;
  hold: number;
  duration: number;
  width: number;
  count: number;
  size: number;
  impactSize?: number;
  /** Ordered contacts from real executed effects, in authored animation seconds. */
  contacts?: readonly number[];
  lethalContact?: number;
}
export function vfxScalar(value: number | VfxScalar, strength: number): number {
  return typeof value === 'number' ? value : value.base + (value.perStrength ?? 0) * strength;
}
export function createActionChoreography(
  variant: VfxAction,
  strength: number,
  seed: number,
): ActionChoreography {
  return {
    ...variant,
    seed,
    charge: vfxScalar(variant.charge, strength),
    travel: vfxScalar(variant.travel, strength),
    hold: vfxScalar(variant.hold, strength),
    duration: vfxScalar(variant.duration, strength),
    width: vfxScalar(variant.width, strength),
    count: Math.max(1, Math.floor(vfxScalar(variant.count, strength))),
    size: vfxScalar(variant.size ?? { base: 42, perStrength: 18 }, strength),
    impactSize:
      variant.impactSize === undefined ? undefined : vfxScalar(variant.impactSize, strength),
  };
}

/** Both battlefield renderers use the same authored artwork dimensions. */
export function battlefieldChoreography(
  choreography: ActionChoreography,
  strength: number,
  celestial: boolean,
): ActionChoreography {
  const scale = 1.6 + strength * 0.7;
  return {
    ...choreography,
    size: choreography.size * scale,
    width: choreography.width * scale * (celestial && choreography.delivery === 'beam' ? 0.5 : 1),
    impactSize: choreography.impactSize === undefined ? undefined : choreography.impactSize * scale,
  };
}

export interface VfxPoint {
  x: number;
  y: number;
}
export function arcPoint(start: VfxPoint, end: VfxPoint, t: number, height: number): VfxPoint {
  return {
    x: start.x + (end.x - start.x) * t,
    y: start.y + (end.y - start.y) * t - 4 * height * t * (1 - t),
  };
}

/** A continuous launch, crest and accelerating descent. Both segments share a horizontal tangent. */
export function fallingVolleyPoint(
  source: VfxPoint,
  target: VfxPoint,
  progress: number,
  height: number,
): VfxPoint {
  const p = Math.max(0, Math.min(1, progress));
  const split = 0.65;
  const apex = {
    x: source.x + (target.x - source.x) * split,
    y: Math.min(source.y, target.y) - height,
  };
  if (p < split) {
    const t = p / split;
    return {
      x: source.x + (apex.x - source.x) * t * t,
      y: source.y + (apex.y - source.y) * (2 * t - t * t),
    };
  }
  const t = (p - split) / (1 - split);
  return {
    x: apex.x + (target.x - apex.x) * (2 * t - t * t),
    y: apex.y + (target.y - apex.y) * t * t,
  };
}

export function groundEruptions(start: VfxPoint, end: VfxPoint, count: number, charge: number) {
  return timedGroundEruptions(start, end, count, charge, Math.max(0, count - 1) * 0.13);
}

export function timedGroundEruptions(
  start: VfxPoint,
  end: VfxPoint,
  count: number,
  charge: number,
  travel: number,
) {
  return Array.from({ length: count }, (_, index) => ({
    x: start.x + ((end.x - start.x) * (index + 1)) / count,
    y: start.y + ((end.y - start.y) * (index + 1)) / count,
    start: charge + (index / Math.max(1, count - 1)) * travel,
  }));
}
