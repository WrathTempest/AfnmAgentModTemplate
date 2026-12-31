import { EventStep, EVENT_STEP_KINDS } from '../types/event';

/**
 * Simple hash function that generates a short hash string from input.
 * Uses djb2 algorithm - fast and has good distribution.
 */
export const shortHash = (str: string, length: number = 6): string => {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) + hash) ^ char; // hash * 33 ^ char
  }
  // Convert to base36 and take the specified length
  const hashStr = Math.abs(hash).toString(36);
  return hashStr.substring(0, length).padStart(length, '0');
};

const eventStepKindsSet = new Set<string>(EVENT_STEP_KINDS);

type HashEntry = { kind: string; text?: unknown };

const MAX_HASH_DEPTH = 5;

/**
 * Recursively walk any value, collecting hash entries from objects that look
 * like event steps. Rules for each object:
 *   - has `kind` + `text`           → record { kind, text }; keep recursing
 *   - has `kind` that is a step kind → record { kind };       keep recursing
 *   - otherwise                      → just keep recursing
 * Recursion stops at MAX_HASH_DEPTH to avoid excessive traversal.
 */
const collectHashEntries = (val: unknown, out: HashEntry[], depth: number = 0): void => {
  if (depth > MAX_HASH_DEPTH) return;
  if (val === null || typeof val !== 'object') return;

  if (Array.isArray(val)) {
    for (const item of val) collectHashEntries(item, out, depth + 1);
    return;
  }

  const obj = val as Record<string, unknown>;
  if (typeof obj['kind'] === 'string') {
    if ('text' in obj) {
      out.push({ kind: obj['kind'], text: obj['text'] });
    } else if (eventStepKindsSet.has(obj['kind'])) {
      out.push({ kind: obj['kind'] });
    }
  }

  for (const v of Object.values(obj)) {
    collectHashEntries(v, out, depth + 1);
  }
};

/**
 * Generates a hash for an event based on its narrative structure.
 * This hash identifies the event for the "skip seen dialogue" feature.
 *
 * Only the kind and text fields of each step (at any nesting depth) contribute
 * to the hash. All other fields — enemy rosters, item ids, conditions, etc. —
 * are discarded, so the hash is stable across dynamically-generated data.
 */
export const hashEventContent = (steps: EventStep[]): string => {
  const entries: HashEntry[] = [];
  collectHashEntries(steps, entries);
  return shortHash(JSON.stringify(entries), 8);
};

/**
 * Generates a hash for a single piece of dialogue text.
 * Used to track which specific text within an event has been seen.
 * Hashes the FINAL rendered text (with variables substituted).
 */
export const hashDialogueText = (text: string, character?: string): string => {
  const content = character ? `${character}:${text}` : text;
  return shortHash(content, 6);
};
