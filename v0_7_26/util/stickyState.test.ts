/**
 * Tests for the stickyState module: file-backed persistence with a one-time
 * localStorage migration on first load. The Electron myFS bridge is mocked
 * via window.myFS so the module behaves as it does inside the renderer.
 */

import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  __resetStickyStateForTesting,
  flushStickyState,
  getStickyValue,
  initializeStickyState,
  isStickyStateInitialized,
  setStickyValue,
  subscribeStickyState,
} from './stickyState';

// ---------------------------------------------------------------------------
// Mock window.myFS so the renderer-side module believes it has a file backend.
// ---------------------------------------------------------------------------
// The sticky state is persisted via dedicated IPC handlers (readStickyState /
// writeStickyState) that point at the saves folder. The mock holds a single
// sticky-state payload string, since the saves-folder file has a fixed name.
let stickyStateFile: string | null = null;

const myFSMock = {
  readStickyState: vi.fn(async (): Promise<string | null> => stickyStateFile),
  writeStickyState: vi.fn(async (data: string): Promise<boolean> => {
    stickyStateFile = data;
    return true;
  }),
};

// ---------------------------------------------------------------------------
// Mock localStorage. The module does its own JSON parsing, so the mock only
// needs to satisfy getItem/setItem/removeItem/key/length semantics.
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
  vi.stubGlobal('window', {
    myFS: myFSMock,
  });
  vi.stubGlobal('localStorage', localStorageMock);
});

afterAll(() => {
  vi.unstubAllGlobals();
});

beforeEach(() => {
  // Reset both the mock sticky-state file and the mock localStorage between
  // tests.
  stickyStateFile = null;
  localStorageStore = {};
  myFSMock.readStickyState.mockClear();
  myFSMock.writeStickyState.mockClear();
  // Reset module-level singletons so each test sees a clean first-load path.
  __resetStickyStateForTesting();
});

afterEach(async () => {
  // Drain any pending debounced flush so each test starts from a clean slate.
  await flushStickyState();
});

// ---------------------------------------------------------------------------
// getStickyValue / setStickyValue (sync, before init)
// ---------------------------------------------------------------------------
describe('sync access before initializeStickyState', () => {
  it('returns the default value when neither file nor localStorage has it', () => {
    expect(getStickyValue('absent', 'fallback')).toBe('fallback');
  });

  it('falls back to localStorage when the file has not loaded yet', () => {
    localStorageStore['preset'] = JSON.stringify(42);
    expect(getStickyValue('preset', 0)).toBe(42);
  });

  it('setStickyValue writes through to localStorage as a safety net', () => {
    setStickyValue('mirror', { a: 1 });
    expect(JSON.parse(localStorageStore['mirror'])).toEqual({ a: 1 });
  });

  it('setStickyValue notifies subscribers synchronously', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeStickyState(listener);

    setStickyValue('notify', 'value');
    expect(listener).toHaveBeenCalledTimes(1);

    // Unchanged value should NOT notify (identity-stable setter guard).
    setStickyValue('notify', 'value');
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    setStickyValue('notify', 'changed');
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

// ---------------------------------------------------------------------------
// initializeStickyState: load existing file
// ---------------------------------------------------------------------------
describe('initializeStickyState loading from file', () => {
  it('reads the file and populates the cache without touching localStorage', async () => {
    stickyStateFile = JSON.stringify({ fontSize: 18, darkMode: false });

    await initializeStickyState();

    expect(isStickyStateInitialized()).toBe(true);
    expect(getStickyValue<number>('fontSize', 0)).toBe(18);
    expect(getStickyValue<boolean>('darkMode', true)).toBe(false);
    // Migration must NOT be re-run when the file already exists.
    expect(localStorageStore['sticky_state_migrated']).toBeUndefined();
    expect(myFSMock.writeStickyState).not.toHaveBeenCalled();
  });

  it('uses the default when a loaded file omits a stale localStorage preference', async () => {
    stickyStateFile = JSON.stringify({});
    localStorageStore['darkMode'] = JSON.stringify(false);

    await initializeStickyState();

    expect(getStickyValue<boolean>('darkMode', true)).toBe(true);
  });

  it('returns the same promise on repeated calls', async () => {
    const first = initializeStickyState();
    const second = initializeStickyState();
    expect(second).toBe(first);
    await first;
  });
});

// ---------------------------------------------------------------------------
// initializeStickyState: first-load migration from localStorage
// ---------------------------------------------------------------------------
describe('initializeStickyState first-load migration', () => {
  it('copies localStorage entries into the file when the file is missing', async () => {
    localStorageStore['masterVolume'] = JSON.stringify(0.5);
    localStorageStore['GameLanguage'] = JSON.stringify('zh-CN');

    await initializeStickyState();

    expect(myFSMock.writeStickyState).toHaveBeenCalledTimes(1);
    const writtenPayload = JSON.parse(myFSMock.writeStickyState.mock.calls[0][0]);
    expect(writtenPayload.masterVolume).toBe(0.5);
    expect(writtenPayload.GameLanguage).toBe('zh-CN');

    // After migration, reads come from the in-memory cache (file-backed).
    expect(getStickyValue<number>('masterVolume', 1)).toBe(0.5);
    expect(getStickyValue<string>('GameLanguage', 'en')).toBe('zh-CN');

    // localStorage entries are preserved as a safety net.
    expect(localStorageStore['masterVolume']).toBe(JSON.stringify(0.5));
    expect(localStorageStore['sticky_state_migrated']).toBe('true');
  });

  it('skips the migration flag key when copying localStorage entries', async () => {
    // Pre-existing migration flag from a stale state should not be copied
    // into the sticky state file.
    localStorageStore['sticky_state_migrated'] = 'true';
    localStorageStore['keep'] = JSON.stringify('ok');

    await initializeStickyState();

    const writtenPayload = JSON.parse(myFSMock.writeStickyState.mock.calls[0][0]);
    expect(writtenPayload.sticky_state_migrated).toBeUndefined();
    expect(writtenPayload.keep).toBe('ok');
  });

  it('skips non-JSON localStorage entries without throwing', async () => {
    localStorageStore['broken'] = 'not-json-{';
    localStorageStore['good'] = JSON.stringify('ok');

    await initializeStickyState();

    const writtenPayload = JSON.parse(myFSMock.writeStickyState.mock.calls[0][0]);
    expect(writtenPayload.broken).toBeUndefined();
    expect(writtenPayload.good).toBe('ok');
  });

  it('does not write a file when localStorage is empty', async () => {
    await initializeStickyState();

    expect(isStickyStateInitialized()).toBe(true);
    expect(myFSMock.writeStickyState).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// setStickyValue after init: debounced flush to disk
// ---------------------------------------------------------------------------
describe('setStickyValue debounced persistence', () => {
  it('writes the entire cache to disk via writeStickyState after a write', async () => {
    stickyStateFile = JSON.stringify({ existing: 1 });
    await initializeStickyState();

    setStickyValue('newKey', 'newValue');
    await flushStickyState();

    const writtenPayload = JSON.parse(myFSMock.writeStickyState.mock.calls[0][0]);
    expect(writtenPayload.existing).toBe(1);
    expect(writtenPayload.newKey).toBe('newValue');
  });

  it('coalesces multiple writes within the debounce window into one disk write', async () => {
    stickyStateFile = JSON.stringify({});
    await initializeStickyState();

    setStickyValue('a', 1);
    setStickyValue('b', 2);
    setStickyValue('c', 3);
    await flushStickyState();

    expect(myFSMock.writeStickyState).toHaveBeenCalledTimes(1);
  });
});
