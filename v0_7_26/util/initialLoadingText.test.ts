/** Regression for issue #10402: initial loading splash must match the player's language. */

import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  __resetStickyStateForTesting,
  getStickyValue,
  initializeStickyState,
  setStickyValue,
} from './stickyState';
import { getInitialLoadingText } from './initialLoadingText';

// Mirror the App-level storage key used by TranslationProvider.
const GAME_LANGUAGE_KEY = 'GameLanguage';

// Mock window.myFS so the renderer-side module believes it has a file backend.
const myFSMock = {
  readStickyState: vi.fn(async (): Promise<string | null> => null),
  writeStickyState: vi.fn(async (_data: string): Promise<boolean> => true),
};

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
  vi.stubGlobal('window', { myFS: myFSMock });
  vi.stubGlobal('localStorage', localStorageMock);
});

afterAll(() => {
  vi.unstubAllGlobals();
});

beforeEach(() => {
  localStorageStore = {};
  myFSMock.readStickyState.mockClear();
  myFSMock.writeStickyState.mockClear();
  __resetStickyStateForTesting();
});

afterEach(() => {
  __resetStickyStateForTesting();
  localStorageStore = {};
});

describe('getInitialLoadingText (issue #10402)', () => {
  it('returns the Spanish "Loading..." when Spanish is the persisted language', async () => {
    localStorageStore[GAME_LANGUAGE_KEY] = JSON.stringify('es');
    await initializeStickyState();

    expect(getInitialLoadingText()).toBe('Cargando...');
  });

  it('returns the Russian "Loading..." when Russian is the persisted language', async () => {
    localStorageStore[GAME_LANGUAGE_KEY] = JSON.stringify('ru');
    await initializeStickyState();

    expect(getInitialLoadingText()).toBe('Загрузка...');
  });

  it('returns the Simplified Chinese "Loading..." when zh-CN is the persisted language', async () => {
    localStorageStore[GAME_LANGUAGE_KEY] = JSON.stringify('zh-CN');
    await initializeStickyState();

    expect(getInitialLoadingText()).toBe('加载中...');
  });

  it('falls back to English "Loading..." when no language is persisted yet', () => {
    expect(getInitialLoadingText()).toBe('Loading...');
  });

  it('falls back to English "Loading..." for an unknown language code', async () => {
    // A stale or unknown code must never crash or render an undefined string.
    localStorageStore[GAME_LANGUAGE_KEY] = JSON.stringify('xx-unknown');
    await initializeStickyState();

    expect(getInitialLoadingText()).toBe('Loading...');
  });

  it('reflects the most recent language picked via setStickyValue without an explicit reload', async () => {
    await initializeStickyState();
    setStickyValue(GAME_LANGUAGE_KEY, 'ja');

    expect(getStickyValue(GAME_LANGUAGE_KEY, 'en')).toBe('ja');
    expect(getInitialLoadingText()).toBe('読み込み中...');
  });
});
