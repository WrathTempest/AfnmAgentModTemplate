/**
 * Sticky State, file-backed persistence for cross-launch UI preferences.
 *
 * Replaces localStorage as the source of truth for user preferences
 * (keybinds, game settings, audio, theme, language, etc.) so that those
 * values live in a file on disk and can be picked up by Steam Cloud sync.
 *
 * The backing file lives in the saves folder (not the cache folder) because
 * Steam Cloud syncs the saves folder; the cache folder is local-only. The
 * save browser skips this file via the `listSaves` IPC filter so it never
 * appears as a save in the main menu.
 *
 * Migration: on first load, if the backing file does not exist, every entry
 * in localStorage is copied into the file. localStorage entries are left in
 * place as a safety net. Reads always go through the in-memory cache, which
 * is populated from the file (after migration), so subsequent runs no longer
 * rely on localStorage values.
 *
 * Reads are synchronous (served from the in-memory cache). Writes update the
 * cache synchronously and asynchronously flush to disk via a single debounced
 * file write, so callers can use the existing `useStickyState`-style hook API
 * without React Suspense.
 */

const MIGRATION_FLAG_KEY = 'sticky_state_migrated';
const DEBOUNCE_MS = 250;

const stickyStateCache: Map<string, unknown> = new Map();
const stickyStateListeners: Set<() => void> = new Set();

let stickyStateInitialized = false;
let stickyStateInitializing: Promise<void> | null = null;
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let pendingFlush: Promise<void> | null = null;
let cacheRevision = 0;

const hasFileBackend = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.myFS?.readStickyState === 'function' &&
  typeof window.myFS?.writeStickyState === 'function';

/**
 * Returns true once `initializeStickyState` has resolved. Hooks may use this
 * to decide whether to re-read values once the file has loaded. In practice
 * the file is loaded synchronously enough that the initial render already
 * sees correct values; this is mainly for diagnostics.
 */
export const isStickyStateInitialized = (): boolean => stickyStateInitialized;

/**
 * Load sticky state from disk, migrating any pre-existing localStorage entries
 * if the file does not yet exist. Safe to call multiple times. Subsequent
 * calls return the cached initialization promise.
 */
export const initializeStickyState = (): Promise<void> => {
  if (stickyStateInitialized) return Promise.resolve();
  if (stickyStateInitializing) return stickyStateInitializing;

  stickyStateInitializing = (async () => {
    let fileValues: Record<string, unknown> | null = null;

    if (hasFileBackend()) {
      try {
        const raw = await window.myFS.readStickyState();
        if (raw) {
          const parsed = JSON.parse(raw) as Record<string, unknown>;
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            fileValues = parsed;
          }
        }
      } catch (error) {
        // Corrupt file: fall back to localStorage migration.
        console.error('[stickyState] Failed to read sticky state file:', error);
      }
    }

    if (fileValues === null) {
      // No file yet. Migrate from localStorage. localStorage is left intact
      // (we do not own every key in it; only this module's consumers migrate
      // out, and erasing unrelated keys would be destructive).
      fileValues = {};
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (!key) continue;
          if (key === MIGRATION_FLAG_KEY) continue;
          const raw = localStorage.getItem(key);
          if (raw === null) continue;
          try {
            fileValues[key] = JSON.parse(raw);
          } catch {
            // Skip non-JSON entries; they cannot round-trip through the file.
          }
        }
      } catch (error) {
        console.error('[stickyState] Failed to migrate localStorage entries:', error);
      }

      if (Object.keys(fileValues).length > 0 && hasFileBackend()) {
        try {
          await window.myFS.writeStickyState(JSON.stringify(fileValues));
        } catch (error) {
          console.error('[stickyState] Failed to write migrated sticky state file:', error);
        }
      }

      try {
        localStorage.setItem(MIGRATION_FLAG_KEY, 'true');
      } catch {
        // localStorage may be unavailable (private mode, etc.). Non-fatal.
      }
    }

    for (const [key, value] of Object.entries(fileValues)) {
      stickyStateCache.set(key, value);
    }
    stickyStateInitialized = true;
  })();

  return stickyStateInitializing;
};

/**
 * Synchronously read a sticky state value. Falls back to localStorage until
 * the file has loaded, so the first render of a component that calls this
 * before `initializeStickyState` resolves still sees correct values.
 */
export const getStickyValue = <T>(key: string, defaultValue: T): T => {
  if (stickyStateCache.has(key)) {
    return stickyStateCache.get(key) as T;
  }
  if (stickyStateInitialized) return defaultValue;
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null && raw !== undefined && raw !== 'undefined') {
      return JSON.parse(raw) as T;
    }
  } catch {
    // Ignore parse errors; fall through to default.
  }
  return defaultValue;
};

const notifyStickyStateListeners = (): void => {
  for (const listener of stickyStateListeners) {
    try {
      listener();
    } catch (error) {
      console.error('[stickyState] Listener threw:', error);
    }
  }
};

/**
 * Force an immediate flush of pending sticky-state changes to disk. Returns
 * a promise that resolves once the file write completes (or rejects on
 * error). Most callers should let the debounced timer handle persistence;
 * this is exposed for shutdown paths and tests.
 */
export const flushStickyState = (): Promise<void> => {
  if (!hasFileBackend()) return Promise.resolve();
  if (pendingFlush) return pendingFlush;
  if (flushTimer !== null) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }

  const revision = cacheRevision;
  const payload: Record<string, unknown> = {};
  for (const [key, value] of stickyStateCache) {
    payload[key] = value;
  }

  pendingFlush = window.myFS
    .writeStickyState(JSON.stringify(payload))
    .then((success) => {
      if (!success) throw new Error('Sticky-state write returned false');
      pendingFlush = null;
      // A debounce timer can fire while this write is pending. Drain those
      // changes before resolving, otherwise the latest layouts remain only in memory.
      if (cacheRevision !== revision) return flushStickyState();
    })
    .catch((error: unknown) => {
      pendingFlush = null;
      console.error('[stickyState] Failed to write sticky state file:', error);
    });

  return pendingFlush;
};

const scheduleStickyStateFlush = (): void => {
  if (!hasFileBackend()) return;
  if (flushTimer !== null) return;

  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flushStickyState();
  }, DEBOUNCE_MS);
};

/**
 * Update a sticky state value, notify subscribers, and schedule an async
 * flush to disk. The in-memory cache is the source of truth for subsequent
 * reads; the file is updated on a debounced timer to coalesce bursts of
 * writes into a single disk operation.
 */
export const setStickyValue = <T>(key: string, value: T): void => {
  const previous = stickyStateCache.get(key);
  stickyStateCache.set(key, value);

  // Keep localStorage in sync as a safety net for non-Electron environments
  // (web preview, dev tools) and to make debugging easier. This is a write-
  // only mirror; reads always come from the in-memory cache.
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage may be unavailable; non-fatal.
  }

  // Skip the file flush when value is unchanged. Avoids hammering disk on
  // identity-stable setter calls (e.g. setState from React StrictMode).
  if (Object.is(previous, value)) return;

  cacheRevision++;
  notifyStickyStateListeners();
  scheduleStickyStateFlush();
};

/**
 * Subscribe to sticky-state mutations. Returns an unsubscribe function.
 * Listeners fire after every `setStickyValue` call. Useful for components
 * that need to re-read values on change (e.g. mui ThemeProvider polling
 * GameLanguage for font multiplier swaps).
 */
export const subscribeStickyState = (listener: () => void): (() => void) => {
  stickyStateListeners.add(listener);
  return () => {
    stickyStateListeners.delete(listener);
  };
};

/**
 * Reset module state for testing. Not exported from the public surface.
 * Each test should call this in beforeEach so module-level singletons
 * (cache, init flag, debounce timer) start from a clean slate.
 */
export const __resetStickyStateForTesting = (): void => {
  stickyStateCache.clear();
  stickyStateListeners.clear();
  stickyStateInitialized = false;
  stickyStateInitializing = null;
  if (flushTimer !== null) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  pendingFlush = null;
  cacheRevision = 0;
};
