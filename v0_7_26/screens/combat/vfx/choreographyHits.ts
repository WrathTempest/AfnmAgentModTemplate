import { combatHitCadence } from '../../../data/audio/combat/hit';
import type { ActionChoreography } from './choreographyMotion';
import { isProjectileDelivery, projectileCount, projectileMovement } from './projectileMotion';

/** Dense simultaneous payloads read as a short roll inside their contact/shatter envelope.
 * These are audible accents, not additional gameplay hits or delayed damage.
 */
export function contactRoll(contact: number, payloads: number, window: number): number[] {
  const count = Math.max(1, Math.ceil(Math.sqrt(payloads)));
  const span = Math.max(
    0,
    Math.min(
      window,
      combatHitCadence.flurryDuration,
      (count - 1) * combatHitCadence.flurryInterval,
    ),
  );
  if (span === 0) return [contact];
  return Array.from({ length: count }, (_, i) => contact + (i / (count - 1)) * span);
}

/** Authored presentation times, before either scene applies its playback speed. */
export function choreographyHitTimes(c: ActionChoreography, density = 1): number[] {
  if (c.contacts?.length) return [...c.contacts];
  const contact = c.charge + c.travel;
  const remaining = Math.max(0, c.duration - contact);
  if (c.delivery === 'spray') {
    const span = Math.min(remaining, c.hold);
    const count = Math.max(1, Math.ceil(span / combatHitCadence.sprayInterval));
    return Array.from({ length: count }, (_, i) => contact + i * combatHitCadence.sprayInterval);
  }
  if (isProjectileDelivery(c.delivery) && c.material)
    return contactRoll(
      contact,
      projectileCount(c, projectileMovement(c.material), false, density),
      Math.min(0.3, remaining),
    );
  return [contact];
}
