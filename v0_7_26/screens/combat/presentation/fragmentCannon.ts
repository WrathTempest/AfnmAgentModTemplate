import type { Buff } from '../../../types/buff';
import type { ActionChoreography } from '../vfx/choreographyMotion';

/** Resolve the owned cannon only while both manifestations are active. */
export function twinFragmentCannon(buffs: readonly Buff[]): Buff | undefined {
  if (!buffs.some((buff) => buff.name === 'Splinter Bore' && buff.stacks > 0)) return;
  return buffs.find((buff) => buff.name === 'Fragment Cannon' && buff.stacks > 0);
}

/** Shared by the cannon artwork and its moving muzzle origins. */
export function fragmentCannonRecoil(action: ActionChoreography, elapsed: number): number {
  const age = elapsed / 0.6 - action.charge;
  const span = Math.max(0.01, action.travel - Math.min(0.18, action.travel));
  return age >= 0 && age <= span
    ? 4 * Math.pow(1 - (((age / span) * (action.count - 1)) % 1), 2)
    : 0;
}
