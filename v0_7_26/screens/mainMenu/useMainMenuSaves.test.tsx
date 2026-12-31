// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { SaveFileInfo } from '../../types/electron';
import { useMainMenuSaves } from './useMainMenuSaves';
import { MusicManagerContext } from '../../components/audio/AudioManagerContext';

const wrapper = ({ children }: React.PropsWithChildren) => (
  <MusicManagerContext.Provider
    value={{
      setBgm: vi.fn(),
      setBgmOverride: vi.fn(),
      setAmbience: vi.fn(),
      setAmbienceOverlay: vi.fn(),
    }}
  >
    {children}
  </MusicManagerContext.Provider>
);

vi.mock('../../data/audio/music', () => ({ musicMap: { Sect: [] } }));
vi.mock('../../util/saveMigrator', () => ({
  SaveMigrator: {
    getInstance: () => ({ migrateSaves: async () => ({ migratedCount: 0, errors: [] }) }),
  },
}));
vi.mock('../../util/getPlayerImages', () => ({ getActivePlayerPosePack: () => ({ idle: '' }) }));
vi.mock('../../util/determineCurrentScreen', () => ({ determineCurrentScreen: () => 'location' }));
vi.mock('../../util/translation', () => ({ t: (text: string) => text }));
vi.mock('../worldMap/preloadWorldMapTerrainForLocation', () => ({
  preloadWorldMapTerrainForLocation: vi.fn(),
}));
vi.mock('../../data/locations/locations', () => ({ locationMap: {} }));

function deferred<T>() {
  let resolve: (value: T) => void = () => {
    throw new Error('Promise not initialized');
  };
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

const saves: SaveFileInfo[] = [
  {
    name: 'existing-save',
    lastModified: 100,
    size: 100,
    metadata: {
      playerName: 'Existing Player',
      characterCreated: true,
      realm: 'mundane',
      realmProgress: 'Early',
      age: 19,
      createdAt: 100,
      playtime: 0,
      version: '0.7.14',
      mods: [],
    },
  },
];

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('waits for save discovery, backups and the character preview before revealing the menu', async () => {
  const listing = deferred<SaveFileInfo[]>();
  const backups = deferred<{ name: string; lastModified: number }[]>();
  const preview = deferred<string>();
  const readSave = vi.fn(() => preview.promise);
  vi.stubGlobal('myFS', {
    listSaves: () => listing.promise,
    discoverSaveBackupFolders: () => backups.promise,
    readSave,
  });
  const { result } = renderHook(useMainMenuSaves, { wrapper });
  expect(result.current.menuReady).toBe(false);
  await act(async () => listing.resolve(saves));
  expect(result.current.saves).toHaveLength(1);
  expect(result.current.menuReady).toBe(false);
  expect(readSave).not.toHaveBeenCalled();
  await act(async () => backups.resolve([]));
  expect(readSave).toHaveBeenCalledWith('existing-save');
  expect(result.current.menuReady).toBe(false);
  await act(async () =>
    preview.resolve(
      JSON.stringify({
        newGame: { characterCreated: true },
        player: { player: { forename: 'Existing' } },
      }),
    ),
  );
  expect(result.current.menuReady).toBe(true);
  expect(result.current.previewPlayerData?.forename).toBe('Existing');
});

it('keeps the initialized menu visible while refreshing saves', async () => {
  const refreshListing = deferred<SaveFileInfo[]>();
  const listSaves = vi
    .fn()
    .mockResolvedValueOnce(saves)
    .mockReturnValueOnce(refreshListing.promise);
  vi.stubGlobal('myFS', {
    listSaves,
    discoverSaveBackupFolders: async () => [],
    readSave: async () =>
      JSON.stringify({
        newGame: { characterCreated: true },
        player: { player: { forename: 'Existing' } },
      }),
  });
  const { result } = renderHook(useMainMenuSaves, { wrapper });
  await waitFor(() => expect(result.current.menuReady).toBe(true));

  let refresh: Promise<void> | undefined;
  act(() => {
    refresh = result.current.loadSaves();
  });
  expect(result.current.menuReady).toBe(true);

  if (!refresh) {
    throw new Error('Save refresh did not start');
  }
  await act(async () => {
    refreshListing.resolve(saves);
    await refresh;
  });
  await waitFor(() => expect(result.current.menuReady).toBe(true));
});

it('only reveals the new-player menu after confirming there are no saves', async () => {
  const listing = deferred<SaveFileInfo[]>();
  const readSave = vi.fn();
  vi.stubGlobal('myFS', {
    listSaves: () => listing.promise,
    discoverSaveBackupFolders: async () => [],
    readSave,
  });
  const { result } = renderHook(useMainMenuSaves, { wrapper });
  expect(result.current.menuReady).toBe(false);
  await act(async () => listing.resolve([]));
  await waitFor(() => expect(result.current.menuReady).toBe(true));
  expect(result.current.saves).toHaveLength(0);
  expect(readSave).not.toHaveBeenCalled();
});

it('does not leave the menu hidden if a save has no preview data', async () => {
  vi.stubGlobal('myFS', {
    listSaves: async () => saves,
    discoverSaveBackupFolders: async () => [],
    readSave: async () => null,
  });
  const { result } = renderHook(useMainMenuSaves, { wrapper });
  await waitFor(() => expect(result.current.menuReady).toBe(true));
  expect(result.current.saves).toHaveLength(1);
  expect(result.current.previewPlayerData).toBeNull();
});
