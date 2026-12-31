// @vitest-environment jsdom
import { configureStore } from '@reduxjs/toolkit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { rootReducer } from '../store';
import { DebouncedSaveManager } from './debouncedSaveManager';
import { migrateVersion } from './versionMigrator';

vi.mock('./versionMigrator', () => ({
  migrateVersion: vi.fn(),
}));

const mockedMigrateVersion = vi.mocked(migrateVersion);

const installSaveApis = (saveData: string, currentVersion: string): void => {
  Object.defineProperty(window, 'myFS', {
    configurable: true,
    value: {
      readSave: vi.fn(async () => saveData),
      writeSave: vi.fn(async () => true),
      writeSaveBackup: vi.fn(async () => true),
    },
  });
  Object.defineProperty(window, 'app', {
    configurable: true,
    value: { getVersion: vi.fn(async () => currentVersion) },
  });
};

afterEach(() => {
  mockedMigrateVersion.mockReset();
  Reflect.deleteProperty(window, 'myFS');
  Reflect.deleteProperty(window, 'app');
});

describe('DebouncedSaveManager migration failures', () => {
  it('rejects a save when its repair migration fails', async () => {
    const store = configureStore({ reducer: rootReducer });
    const state = { ...store.getState(), version: { version: '0.7.12-oldbuild' } };
    installSaveApis(JSON.stringify(state), '0.7.12-build');
    mockedMigrateVersion.mockRejectedValue(new Error('repair failed'));

    const onLoadSuccess = vi.fn();
    const onLoadError = vi.fn();
    const manager = new DebouncedSaveManager({
      saveName: 'save',
      saveInterval: 60_000,
      store,
      onLoadSuccess,
      onLoadError,
    });

    const loadedState = await manager.initialize();
    manager.stopPeriodicSave();

    expect(loadedState).toBeNull();
    expect(onLoadSuccess).not.toHaveBeenCalled();
    expect(onLoadError).toHaveBeenCalledOnce();
  });

  it('keeps rejecting an older save when its migration fails', async () => {
    const store = configureStore({ reducer: rootReducer });
    const state = { ...store.getState(), version: { version: '0.7.11' } };
    installSaveApis(JSON.stringify(state), '0.7.12-build');
    mockedMigrateVersion.mockRejectedValue(new Error('old schema failed'));

    const onLoadSuccess = vi.fn();
    const onLoadError = vi.fn();
    const manager = new DebouncedSaveManager({
      saveName: 'save',
      saveInterval: 60_000,
      store,
      onLoadSuccess,
      onLoadError,
    });

    const loadedState = await manager.initialize();
    manager.stopPeriodicSave();

    expect(loadedState).toBeNull();
    expect(onLoadSuccess).not.toHaveBeenCalled();
    expect(onLoadError).toHaveBeenCalledOnce();
  });

  it('does not overwrite a save when the pre-migration backup fails', async () => {
    const store = configureStore({ reducer: rootReducer });
    const state = { ...store.getState(), version: { version: '0.7.15' } };
    installSaveApis(JSON.stringify(state), '0.7.16');
    mockedMigrateVersion.mockResolvedValue({ ...state, version: { version: '0.7.16' } });
    const writeSave = vi.fn(async () => true);
    Object.defineProperty(window, 'myFS', {
      configurable: true,
      value: {
        readSave: vi.fn(async () => JSON.stringify(state)),
        writeSave,
        writeSaveBackup: vi.fn(async () => false),
      },
    });
    const onLoadError = vi.fn();
    const manager = new DebouncedSaveManager({
      saveName: 'save',
      saveInterval: 60_000,
      store,
      onLoadError,
    });

    expect(await manager.initialize()).toBeNull();
    manager.stopPeriodicSave();
    expect(writeSave).not.toHaveBeenCalled();
    expect(onLoadError).toHaveBeenCalledOnce();
  });
});

it('sends sealed history to disk once and reuses the committed block IDs on subsequent saves', async () => {
  const initial = rootReducer(undefined, { type: 'test/init' });
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initial,
      newGame: { ...initial.newGame, characterCreated: true },
      sect: { ...initial.sect, populationEventArchive: ['test-block'] },
    },
  });
  const writeSave = vi.fn(async (_name: string, _json: string) => true);
  const writeSaveWithHistory = vi.fn(async (_name: string, _json: string) => ['committed-id']);
  Object.defineProperty(window, 'myFS', {
    configurable: true,
    value: { writeSave, writeSaveWithHistory },
  });
  const manager = new DebouncedSaveManager({ saveName: 'test', saveInterval: 60000, store });
  await manager.forceSave('seal archive');
  await manager.forceSave('ordinary autosave');
  expect(writeSaveWithHistory).toHaveBeenCalledTimes(1);
  expect(JSON.parse(writeSaveWithHistory.mock.calls[0][1]).sect.populationEventArchive).toEqual([
    'test-block',
  ]);
  const next = JSON.parse(writeSave.mock.calls[0][1]).sect;
  expect(next.populationEventBlocks).toEqual(['committed-id']);
  expect(next.populationEventArchive).toBeUndefined();
  expect(store.getState().sect.populationEventArchive).toEqual(['test-block']);
});
