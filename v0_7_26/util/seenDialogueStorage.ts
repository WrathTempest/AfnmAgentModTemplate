/**
 * Utilities for managing seen dialogue in localStorage.
 * Seen dialogue is stored globally (shared across all save files).
 *
 * Optimized to:
 * - Store per-event (each event hash has its own localStorage key)
 * - Cache in memory (only load from disk once per event, per session)
 */

const SEEN_DIALOGUE_PREFIX = 'SeenDialogue_';

// In-memory cache: eventHash -> Set of dialogueHashes
// Using Set for O(1) lookups instead of array includes
const cache = new Map<string, Set<string>>();

/**
 * Get the localStorage key for a specific event.
 */
const getStorageKey = (eventHash: string): string => {
  return `${SEEN_DIALOGUE_PREFIX}${eventHash}`;
};

/**
 * Load seen dialogues for an event from localStorage into cache.
 * Returns the cached Set (creates empty if not found).
 */
const loadEventToCache = (eventHash: string): Set<string> => {
  const cached = cache.get(eventHash);
  if (cached !== undefined) {
    return cached;
  }

  try {
    const stored = localStorage.getItem(getStorageKey(eventHash));
    const dialogues = stored ? (JSON.parse(stored) as string[]) : [];
    const dialogueSet = new Set(dialogues);
    cache.set(eventHash, dialogueSet);
    return dialogueSet;
  } catch (error) {
    console.error(`[SeenDialogue] Failed to load event ${eventHash}:`, error);
    const emptySet = new Set<string>();
    cache.set(eventHash, emptySet);
    return emptySet;
  }
};

/**
 * Save the cached dialogues for an event to localStorage.
 */
const saveEventToStorage = (eventHash: string, dialogues: Set<string>): void => {
  try {
    localStorage.setItem(getStorageKey(eventHash), JSON.stringify(Array.from(dialogues)));
  } catch (error) {
    console.error(`[SeenDialogue] Failed to save event ${eventHash}:`, error);
  }
};

/**
 * Check if a specific dialogue has been seen in an event.
 * Uses in-memory cache for fast lookups.
 */
export const isDialogueSeen = (eventHash: string, dialogueHash: string): boolean => {
  const dialogues = loadEventToCache(eventHash);
  return dialogues.has(dialogueHash);
};

/**
 * Mark a dialogue as seen for an event.
 * Updates cache and persists to localStorage.
 */
export const markDialogueSeen = (eventHash: string, dialogueHash: string): void => {
  const dialogues = loadEventToCache(eventHash);

  if (!dialogues.has(dialogueHash)) {
    dialogues.add(dialogueHash);
    saveEventToStorage(eventHash, dialogues);
  }
};

/**
 * Clear all seen dialogue (useful for testing or user preference).
 * Clears both cache and all localStorage entries.
 */
export const clearSeenDialogue = (): void => {
  // Clear cache
  cache.clear();

  // Clear all localStorage entries with our prefix
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(SEEN_DIALOGUE_PREFIX)) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach((key) => localStorage.removeItem(key));
};

/**
 * Get statistics about seen dialogue storage.
 */
export const getSeenDialogueStats = () => {
  let eventCount = 0;
  let totalDialogues = 0;
  let totalSize = 0;

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(SEEN_DIALOGUE_PREFIX)) {
      eventCount++;
      const value = localStorage.getItem(key);
      if (value) {
        totalSize += value.length * 2; // UTF-16 = 2 bytes per char
        try {
          const dialogues = JSON.parse(value) as string[];
          totalDialogues += dialogues.length;
        } catch {
          // Ignore parse errors for stats
        }
      }
    }
  }

  return {
    events: eventCount,
    dialogues: totalDialogues,
    sizeMB: totalSize / 1024 / 1024,
  };
};
