/**
 * Repeat penalty system for triggered events.
 *
 * Every time an event fires we stamp the current `month` into a per-event
 * `_lastSeen` flag. When the same event is considered for firing again, the
 * time since the last trigger scales a multiplicative penalty against its
 * `triggerChance`:
 *
 *   just seen      → near full REPEAT_PENALTY_STRENGTH reduction (rare)
 *   half decay in  → half reduction
 *   fully decayed  → no penalty (full chance)
 *
 * The penalty is independent of the existing `${name}Started` cooldown flag.
 * The cooldown handles the hard "this event is locked out" interval set by
 * `resetMonths`; the repeat penalty softens the chance after the cooldown
 * expires so a freshly-reshown event still feels rare. Both decay together:
 * the cooldown locks the event out for its reset window, then the repeat
 * penalty smoothly ramps its chance back up to normal over
 * REPEAT_PENALTY_DURATION_MONTHS.
 *
 * Default decay of 72 months (6 years) satisfies the issue requirement of 5+
 * years before the cycle fully resets.
 */

/** Number of months for a repeat penalty to fully decay back to no penalty. */
export const REPEAT_PENALTY_DURATION_MONTHS = 72;

/**
 * Strength of the repeat penalty at zero recency. 0.9 means a just-fired event
 * retains 10% of its base triggerChance, ramping back to 100% over the decay
 * window. Tunable from a single place so designers can soften or sharpen the
 * "rarer the more often it fires" curve without touching call sites.
 */
export const REPEAT_PENALTY_STRENGTH = 0.9;

/** Returns the per-event flag key that stores the month the event last fired. */
export const getEventLastSeenFlag = (eventName: string): string => `${eventName}_lastSeen`;

/**
 * Computes the effective trigger chance for an event after applying the repeat
 * penalty. Returns `baseChance` unchanged when the event has never fired (or
 * fired long enough ago that the penalty has fully decayed).
 *
 * `baseChance` is expected to be in the [0, 1] range. If the event has no
 * configured `triggerChance` (i.e. it would otherwise always fire) pass `1`
 * to opt the event into the penalty system with full base chance.
 *
 * `penaltyMonths` is an optional per-event override of the decay window. Leave
 * undefined to use REPEAT_PENALTY_DURATION_MONTHS.
 */
export const applyEventRepeatPenalty = (
  baseChance: number,
  flags: Record<string, number>,
  eventName: string,
  penaltyMonths: number = REPEAT_PENALTY_DURATION_MONTHS,
): number => {
  if (baseChance <= 0) return 0;

  const lastSeen = flags[getEventLastSeenFlag(eventName)];
  if (lastSeen === undefined || lastSeen <= 0) {
    return baseChance;
  }

  const currentMonth = flags.month ?? 0;
  const monthsSinceSeen = currentMonth - lastSeen;
  if (monthsSinceSeen >= penaltyMonths) {
    return baseChance;
  }

  // Linearly decay the penalty: 1.0 right after firing, 0.0 once the window
  // has fully elapsed. Multiply baseChance by (1 - penaltyFactor * strength)
  // so the chance is reduced by up to REPEAT_PENALTY_STRENGTH just after the
  // event fires and recovers smoothly to full.
  const penaltyFactor = 1 - monthsSinceSeen / penaltyMonths;
  const reduction = penaltyFactor * REPEAT_PENALTY_STRENGTH;
  return baseChance * (1 - reduction);
};