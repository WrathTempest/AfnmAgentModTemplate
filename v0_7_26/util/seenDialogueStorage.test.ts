import { beforeAll, beforeEach, afterAll, describe, it, expect, vi } from 'vitest';
import {
  isDialogueSeen,
  markDialogueSeen,
  clearSeenDialogue,
  getSeenDialogueStats,
} from './seenDialogueStorage';

// ---------------------------------------------------------------------------
// Mock localStorage for the Node test environment.
// seenDialogueStorage uses localStorage for persistence and an in-memory cache
// for fast lookups. The mock provides a Map-backed implementation that satisfies
// the localStorage interface used by the module.
// ---------------------------------------------------------------------------
let localStorageStore: Record<string, string> = {};

const localStorageMock = {
  getItem: (key: string): string | null => localStorageStore[key] ?? null,
  setItem: (key: string, value: string): void => {
    localStorageStore[key] = value;
  },
  removeItem: (key: string): void => {
    delete localStorageStore[key];
  },
  clear: (): void => {
    localStorageStore = {};
  },
  get length(): number {
    return Object.keys(localStorageStore).length;
  },
  key: (i: number): string | null => Object.keys(localStorageStore)[i] ?? null,
};

beforeAll(() => {
  vi.stubGlobal('localStorage', localStorageMock);
});

afterAll(() => {
  vi.unstubAllGlobals();
});

beforeEach(() => {
  // Reset backing store first, then clear the module's in-memory cache.
  localStorageStore = {};
  clearSeenDialogue();
});

// ---------------------------------------------------------------------------
// isDialogueSeen
// ---------------------------------------------------------------------------
describe('isDialogueSeen', () => {
  it('returns false for dialogue that has never been marked', () => {
    expect(isDialogueSeen('event1', 'dialogue1')).toBe(false);
  });

  it('returns true after the dialogue is marked seen', () => {
    markDialogueSeen('event1', 'dialogue1');
    expect(isDialogueSeen('event1', 'dialogue1')).toBe(true);
  });

  it('returns false for a different dialogue in the same event', () => {
    markDialogueSeen('event1', 'dialogue1');
    expect(isDialogueSeen('event1', 'dialogue2')).toBe(false);
  });

  it('returns false for the same dialogue hash in a different event', () => {
    markDialogueSeen('event1', 'dialogue1');
    expect(isDialogueSeen('event2', 'dialogue1')).toBe(false);
  });

  it('returns false for every dialogue after clearSeenDialogue', () => {
    markDialogueSeen('event1', 'dialogue1');
    markDialogueSeen('event2', 'dialogue2');
    clearSeenDialogue();
    expect(isDialogueSeen('event1', 'dialogue1')).toBe(false);
    expect(isDialogueSeen('event2', 'dialogue2')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// markDialogueSeen
// ---------------------------------------------------------------------------
describe('markDialogueSeen', () => {
  it('persists the dialogue hash to localStorage under the correct key', () => {
    markDialogueSeen('event1', 'dialogue1');
    const raw = localStorageMock.getItem('SeenDialogue_event1');
    expect(raw).not.toBeNull();
    const stored = JSON.parse(raw!) as string[];
    expect(stored).toContain('dialogue1');
  });

  it('calling twice with the same arguments does not duplicate the stored entry', () => {
    markDialogueSeen('event1', 'dialogue1');
    markDialogueSeen('event1', 'dialogue1');
    const raw = localStorageMock.getItem('SeenDialogue_event1');
    const stored = JSON.parse(raw!) as string[];
    expect(stored.filter((d) => d === 'dialogue1')).toHaveLength(1);
  });

  it('stores multiple dialogues for the same event in a single key', () => {
    markDialogueSeen('event1', 'dialogue1');
    markDialogueSeen('event1', 'dialogue2');
    const raw = localStorageMock.getItem('SeenDialogue_event1');
    const stored = JSON.parse(raw!) as string[];
    expect(stored).toContain('dialogue1');
    expect(stored).toContain('dialogue2');
  });

  it('separates storage by event — two events use two distinct localStorage keys', () => {
    markDialogueSeen('event1', 'dialogue1');
    markDialogueSeen('event2', 'dialogue1');
    expect(localStorageMock.getItem('SeenDialogue_event1')).not.toBeNull();
    expect(localStorageMock.getItem('SeenDialogue_event2')).not.toBeNull();
  });

  it('uses the in-memory cache: stale localStorage data is ignored once cached', () => {
    markDialogueSeen('event1', 'dialogue1');
    // Corrupt the storage entry after the cache has been populated.
    localStorageStore['SeenDialogue_event1'] = '["corrupted"]';
    // Cache still holds the original data, so the result should be true.
    expect(isDialogueSeen('event1', 'dialogue1')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// clearSeenDialogue
// ---------------------------------------------------------------------------
describe('clearSeenDialogue', () => {
  it('removes all SeenDialogue_ keys from localStorage', () => {
    markDialogueSeen('event1', 'dialogue1');
    markDialogueSeen('event2', 'dialogue2');
    clearSeenDialogue();
    expect(localStorageMock.getItem('SeenDialogue_event1')).toBeNull();
    expect(localStorageMock.getItem('SeenDialogue_event2')).toBeNull();
  });

  it('does not remove unrelated localStorage keys', () => {
    localStorageStore['OtherKey'] = 'keep-me';
    markDialogueSeen('event1', 'dialogue1');
    clearSeenDialogue();
    expect(localStorageMock.getItem('OtherKey')).toBe('keep-me');
  });

  it('is idempotent — calling twice does not throw', () => {
    markDialogueSeen('event1', 'dialogue1');
    clearSeenDialogue();
    expect(() => clearSeenDialogue()).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// getSeenDialogueStats
// ---------------------------------------------------------------------------
describe('getSeenDialogueStats', () => {
  it('returns zero counts when nothing has been marked', () => {
    const stats = getSeenDialogueStats();
    expect(stats.events).toBe(0);
    expect(stats.dialogues).toBe(0);
    expect(stats.sizeMB).toBe(0);
  });

  it('counts events correctly', () => {
    markDialogueSeen('event1', 'dialogueA');
    markDialogueSeen('event2', 'dialogueB');
    const stats = getSeenDialogueStats();
    expect(stats.events).toBe(2);
  });

  it('counts total dialogues across events', () => {
    markDialogueSeen('event1', 'dialogueA');
    markDialogueSeen('event1', 'dialogueB');
    markDialogueSeen('event2', 'dialogueC');
    const stats = getSeenDialogueStats();
    expect(stats.dialogues).toBe(3);
  });

  it('sizeMB is greater than zero when data exists', () => {
    markDialogueSeen('event1', 'dialogueA');
    const stats = getSeenDialogueStats();
    expect(stats.sizeMB).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// Persistence across cache resets (simulates a fresh session reading from disk)
// ---------------------------------------------------------------------------
describe('persistence', () => {
  it('reads seen dialogues from localStorage when the cache has been cleared', () => {
    // Simulate data written in a previous session by populating localStorage directly.
    localStorageStore['SeenDialogue_event1'] = JSON.stringify(['oldDialogue']);
    // After clearSeenDialogue() empties the cache, the next lookup should reload from storage.
    // Our beforeEach already called clearSeenDialogue() and reset the store, so we
    // re-populate manually here to represent persisted data before the first call.
    expect(isDialogueSeen('event1', 'oldDialogue')).toBe(true);
  });

  it('does not see dialogues from localStorage after clearSeenDialogue removes them', () => {
    markDialogueSeen('event1', 'dialogue1');
    clearSeenDialogue();
    // localStorage was wiped by clearSeenDialogue; cache was also wiped.
    expect(isDialogueSeen('event1', 'dialogue1')).toBe(false);
  });
});
