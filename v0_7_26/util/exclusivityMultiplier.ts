/**
 * Chance distribution system for "exclusive" items.
 *
 * All pity-gated events are assigned weight multipliers from a dynamically
 * generated odds list. The list is shuffled per-player using a hash of their
 * name, so every player gets the same distribution but with different events
 * in each tier. This guarantees:
 *
 *   - Every player has exactly the same distribution of odds (one high-chance
 *     event, some mid-chance events, many low-chance events).
 *   - Different players have different events at each tier.
 *   - The assignment is fully deterministic and reproducible across sessions.
 *   - The system scales automatically to any number of pity events.
 *
 * A floor of 1 weight slot is always kept so the global pity counter can
 * accumulate and eventually guarantee the event for every player.
 */

/**
 * The elevated-tier multipliers. These are always present regardless of how
 * many pity events exist. Slots beyond this list are filled with 1× so that
 * every player has exactly one event at 10×, one at 8×, etc., while all
 * remaining events are equally rare.
 *
 * Example with 8 pity events:
 *   shuffled slot 0 → 10× (this player stumbles into it easily)
 *   shuffled slot 1 →  8×
 *   shuffled slot 2 →  4×
 *   shuffled slot 3 →  2×
 *   shuffled slots 4–7 →  1× (must actively seek these)
 */
const HIGH_TIERS: readonly number[] = [10, 8, 4, 2];

/** All events not assigned a high tier receive this multiplier. */
const BASE_MULTIPLIER = 1;

/** djb2-variant 32-bit hash returning an unsigned integer. */
function hashString(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return hash >>> 0;
}

/**
 * Produces a deterministic permutation of [0, count) seeded by `seed`.
 * Uses a linear congruential generator + Fisher-Yates shuffle.
 */
function seededPermutation(count: number, seed: number): number[] {
  const arr = Array.from({ length: count }, (_, i) => i);
  let s = seed;
  for (let i = count - 1; i > 0; i--) {
    s = ((s * 1664525 + 1013904223) | 0) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Builds the full odds list for `count` pity events. The first HIGH_TIERS.length
 * slots get elevated multipliers; all remaining slots get BASE_MULTIPLIER.
 * This means the list always covers exactly `count` entries, regardless of
 * how many pity events exist in the game.
 */
function buildOddsForCount(count: number): number[] {
  return Array.from({ length: count }, (_, i) =>
    i < HIGH_TIERS.length ? HIGH_TIERS[i] : BASE_MULTIPLIER,
  );
}

/**
 * Returns the weight multiplier for a specific pity event for a given player.
 *
 * The full odds list is built from the total number of pity events, shuffled
 * per-player, then assigned to each event. Every player is guaranteed to have
 * the HIGH_TIERS multipliers distributed across their events (one at 10×, one
 * at 8×, etc.) with any remaining events at BASE_MULTIPLIER.
 *
 * @param allPityEventIds  Sorted list of all pity event IDs in the game
 *                         (typically the event's `condition` string). This list
 *                         must be the same every call — sort it before passing.
 * @param eventId          The ID of the event being looked up.
 * @param playerName       The player's full name (forename + surname).
 */
export function getEventExclusivityMultiplier(
  allPityEventIds: readonly string[],
  eventId: string,
  playerName: string,
): number {
  const eventIndex = allPityEventIds.indexOf(eventId);
  if (eventIndex === -1) return BASE_MULTIPLIER;

  const count = allPityEventIds.length;
  const playerHash = hashString(playerName);

  // Build an odds list that covers all events, then shuffle it per-player so
  // different players get different events in each tier.
  const odds = buildOddsForCount(count);
  const permutation = seededPermutation(count, playerHash);

  // permutation[eventIndex] is the shuffled slot assigned to this event.
  return odds[permutation[eventIndex]];
}
