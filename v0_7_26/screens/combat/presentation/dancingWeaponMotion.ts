import type { Buff } from '../../../types/buff';
import type { ArenaEvent } from './playback';

export function isDancingWeapon(buff: Buff | undefined): boolean {
  return buff?.buffType === 'Dancing Weapon' || buff?.flag === 'Dancing Weapon';
}

export function isDancingWeaponAttack(event: ArenaEvent): boolean {
  return (
    event.attack &&
    !event.cue?.emitter?.avatar &&
    isDancingWeapon(event.emitterBuff) &&
    !event.selections.some(
      (selection) =>
        selection.choreography.sequence?.kind === 'fragment-cannon' ||
        (!selection.support &&
          selection.action.delivery === 'beam' &&
          selection.choreography.origins),
    )
  );
}

interface Point {
  x: number;
  y: number;
}

export function bladeAimAngle(home: Point, target: Point, bladeAngle = -Math.PI / 2): number {
  const angle = Math.atan2(target.y - home.y, target.x - home.x) - bladeAngle;
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

/** The same sprite approaches, sweeps through contact, then returns to its own slot. */
export function dancingWeaponPose(
  home: Point,
  target: Point,
  elapsed: number,
  contact: number,
  duration: number,
  bladeAngle = -Math.PI / 2,
  reach = 32,
  restAngle = 0,
): Point & { angle: number; travel: number } {
  const resting = { x: home.x, y: home.y, angle: restAngle, travel: 0 };
  if (elapsed <= 0 || elapsed >= duration) return resting;
  const facing = Math.atan2(target.y - home.y, target.x - home.x);
  const dx = Math.cos(facing),
    dy = Math.sin(facing);
  const direction = dx >= 0 ? 1 : -1;
  // Take the shortest turn from the asset's authored blade direction.
  const rotation = bladeAimAngle(home, target, bladeAngle);
  // Keep movement short even when the selected VFX has a long charge or tail.
  const windupStart = Math.max(0, contact - 0.36);
  const windupEnd = windupStart + (contact - windupStart) * 0.44;
  const cutStart = contact - Math.min(0.06, (contact - windupStart) * 0.2);
  const remaining = duration - contact;
  const holdEnd = contact + Math.min(0.065, remaining * 0.3);
  const cutEnd = holdEnd + Math.min(0.065, remaining * 0.2);
  const returnEnd = Math.min(duration, cutEnd + 0.26);
  if (elapsed <= windupStart || elapsed >= returnEnd) return resting;
  const pulled = { x: home.x - dx * 12, y: home.y - dy * 12 - 4 };
  const sweep = Math.max(20, reach * 0.65);
  const halfAngle = 0.8;
  const strike = { x: target.x - dx * reach, y: target.y - dy * reach };
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const ease = (t: number) => t * t * (3 - 2 * t);
  if (elapsed < windupEnd) {
    const t = ease((elapsed - windupStart) / (windupEnd - windupStart));
    return {
      x: mix(home.x, pulled.x, t),
      y: mix(home.y, pulled.y, t),
      angle: mix(restAngle, rotation - direction * halfAngle, t),
      travel: 0,
    };
  }
  if (elapsed < cutStart) {
    const t = (elapsed - windupEnd) / (cutStart - windupEnd);
    const burst = t * t * t;
    return {
      x: mix(pulled.x, strike.x + dy * sweep, burst),
      y: mix(pulled.y, strike.y - dx * sweep, burst),
      angle: rotation - direction * halfAngle,
      travel: burst,
    };
  }
  if (elapsed < cutEnd) {
    // Accelerate into contact, hold exactly there, then snap through the follow-through.
    const t =
      elapsed < contact
        ? 0.5 * Math.pow((elapsed - cutStart) / (contact - cutStart), 2)
        : elapsed < holdEnd
          ? 0.5
          : 0.5 + 0.5 * (1 - Math.pow(1 - (elapsed - holdEnd) / (cutEnd - holdEnd), 3));
    return {
      x: strike.x - dy * mix(-sweep, sweep, t),
      y: strike.y + dx * mix(-sweep, sweep, t),
      angle: rotation + direction * mix(-halfAngle, halfAngle, t),
      travel: 1,
    };
  }
  const progress = (elapsed - cutEnd) / (returnEnd - cutEnd);
  const t = 1 - Math.pow(1 - progress, 3);
  return {
    x: mix(strike.x - dy * sweep, home.x, t),
    y: mix(strike.y + dx * sweep, home.y, t) + Math.sin(t * Math.PI) * 10,
    // Unwind throughout the retreat instead of snapping upright at the home slot.
    angle: mix(rotation + direction * halfAngle, restAngle, ease(t)),
    travel: 1 - t,
  };
}
