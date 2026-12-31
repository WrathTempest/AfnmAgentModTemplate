import { FollowCharacterDefinition } from '../types/character';

/**
 * Stored countdown used for permanent team-ups. The value never ticks down and
 * is never shown to the player (permanent companions display as lasting until
 * dismissed); it only needs to be positive so the party-dissolve check treats
 * the companion as active.
 */
export const PERMANENT_FOLLOW_MONTHS = 1;

/**
 * True when a team-up lasts until manually dismissed rather than for a fixed
 * number of months.
 */
export const isPermanentFollow = (duration: FollowCharacterDefinition['duration']): boolean =>
  duration === 'permanent';

/** Resolves the initial stored month countdown for a team-up of the given duration. */
export const resolveFollowMonths = (duration: FollowCharacterDefinition['duration']): number =>
  duration === 'permanent' ? PERMANENT_FOLLOW_MONTHS : duration;
