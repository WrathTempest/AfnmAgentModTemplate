import type { ManifestationAspect } from '../../types/breakthrough';

/** Maximum value any single aspect can reach. */
export const ASPECT_MAX = 100;

/** All three aspects in display order (top, lower-left, lower-right). */
export const ASPECTS: ManifestationAspect[] = ['creativity', 'empathy', 'agency'];

/** Per-aspect signature colour used across the tab, map glow, and bonuses. */
export const ASPECT_COLOUR: Record<ManifestationAspect, string> = {
  creativity: '#d4b073',
  empathy: '#d68aa6',
  agency: '#d6764a',
};

/** Per-aspect deep glow colour for haloes and pulses. */
export const ASPECT_GLOW: Record<ManifestationAspect, string> = {
  creativity: 'rgba(212, 176, 115, 0.55)',
  empathy: 'rgba(214, 138, 166, 0.55)',
  agency: 'rgba(214, 118, 74, 0.55)',
};

/** Maximum diary entries persisted per manifestation. */
export const MANIFESTATION_LOG_CAP = 100;

/** Maximum recent-consumption entries tracked for the creativity gift. */
export const MANIFESTATION_CONSUMPTION_CAP = 100;

/** Maximum recent-event lockout records (scenes / completed quests) tracked. */
export const MANIFESTATION_EVENT_CAP = 256;

/** Months a scene or completed quest stays locked from replaying. */
export const MANIFESTATION_EVENT_LOCKOUT_MONTHS = 12;

/** Days between log entries. */
export const MANIFESTATION_LOG_DAY_PERIOD = 5;

/** Focus bias weight applied to the focused aspect when picking monthly moves. */
export const FOCUS_BIAS_FOCUSED = 0.6;
/** Focus bias weight applied to each non-focused aspect. */
export const FOCUS_BIAS_OTHER = 0.2;

/** Months between random-encounter manifestation event eligibility. */
export const RANDOM_EVENT_COOLDOWN_MONTHS = 3;

/** Months between creativity gift triggers. */
export const CREATIVITY_GIFT_COOLDOWN_MONTHS = 3;

/** Months between empathy companion eligibility resets (set on miss). */
export const EMPATHY_COMPANION_COOLDOWN_MONTHS = 1;

/** Chance per eligible combat/crafting session that the empathy companion joins. */
export const EMPATHY_COMPANION_TRIGGER_CHANCE = 0.25;

/** Multiplier applied to event reward grants while the agency bonus rolls active. */
export const AGENCY_REWARD_MULTIPLIER = 1.25;

/** Chance per reward grant that the agency bonus multiplier applies. */
export const AGENCY_REWARD_CHANCE = 0.25;

/**
 * Probability of an action succeeding given the manifestation's realm,
 * the opponent/task realm (if any), and the aspect's current value.
 *
 * For actions WITH an opponent realm:
 *   realmBase  = clamp(0.10, 0.90, 0.5 + 0.15 * realmDiff)
 *   aspectLift = 0.55 * (aspectValue - 50) / 100
 *   p = clamp(0.05, 0.95, realmBase + aspectLift)
 *
 * For actions WITHOUT an opponent (forage, art, idle), use the aspect ramp
 * alone, clamped 0.15 to 0.70.
 */
export const computeSuccessProbability = (args: {
  aspectValue: number;
  manifestationRealmIndex: number;
  opponentRealmIndex?: number;
}): number => {
  const aspectClamped = Math.max(0, Math.min(ASPECT_MAX, args.aspectValue));
  if (args.opponentRealmIndex === undefined) {
    return 0.15 + 0.55 * (aspectClamped / ASPECT_MAX);
  }
  const realmDiff = args.manifestationRealmIndex - args.opponentRealmIndex;
  const realmBase = Math.max(0.1, Math.min(0.9, 0.5 + 0.15 * realmDiff));
  const aspectLift = (0.55 * (aspectClamped - 50)) / 100;
  return Math.max(0.05, Math.min(0.95, realmBase + aspectLift));
};
