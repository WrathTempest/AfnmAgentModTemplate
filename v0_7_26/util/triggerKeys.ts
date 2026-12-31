/**
 * Canonical `use.*` trigger keys.
 *
 * Every effect a technique or a buff resolves fires two of these, and each one is
 * looked up in three string-keyed listener indexes before the early-out decides
 * nobody is listening. Building the key with `'use.' + effect.kind` handed those
 * lookups a FRESH string every time, so V8 had to flatten and hash it again on each
 * probe; a heavy build does this a few thousand times a round.
 *
 * Returning the same string instance per suffix means the hash is computed once and
 * cached on it for the rest of the process. The suffixes are closed sets (buff and
 * technique effect kinds, technique elements) that come from static game data, so
 * the caches plateau immediately after load.
 */
const keyCache = (prefix: string): ((suffix: string) => string) => {
  const cache: Record<string, string> = Object.create(null) as Record<string, string>;
  return (suffix: string): string => {
    const existing = cache[suffix];
    if (existing !== undefined) return existing;
    const key = prefix + suffix;
    cache[suffix] = key;
    return key;
  };
};

/** `use.<kind>`, fired by both techniques and buffs for every effect they resolve. */
export const usageTriggerKey = keyCache('use.');

/** `buff.use.<kind>`, the buff-only companion to {@link usageTriggerKey}. */
export const buffUsageTriggerKey = keyCache('buff.use.');

/** Bracket a successful technique's effects, including pre/post-technique buffs. */
export const techniqueStartTrigger = 'technique.start';
export const techniqueCompleteTrigger = 'technique.complete';
