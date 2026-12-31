/**
 * Save Manager
 *
 * Simple interval-based save system that:
 * - Saves every N seconds if state has changed
 * - Gets fresh state directly from Redux store on each save
 * - Writes saves to disk via Electron IPC
 * - Provides loading and initialization from disk
 */

import type { RootState } from '../store';
import { type EnhancedStore } from '@reduxjs/toolkit';
import { migrateVersion } from './versionMigrator';
import { getBackupFolderName } from '../components/contexts/saves/getBackupFolderName';
import { isEqual } from 'lodash';
import type { SaveLoadErrorDetails } from './saveLoadError';
import { parseSaveData } from './repairMalformedSave';

/** A load that has not settled by this point cannot keep the UI blocked forever. */
const SAVE_LOAD_TIMEOUT_MS = 30_000;

export interface SaveManagerOptions {
  saveInterval: number; // milliseconds between saves (default: 10000)
  saveName: string;
  onSaveSuccess?: () => void;
  onSaveError?: (error: Error) => void;
  onLoadSuccess?: (state: RootState) => void;
  onLoadError?: (details: SaveLoadErrorDetails) => void;
  onInitialized?: (loadedState: RootState | null) => void;
  store: EnhancedStore<RootState>; // Redux store - REQUIRED for getting fresh state
}

export class DebouncedSaveManager {
  private saveName: string;
  private saveInterval: number;
  private saveIntervalHandle: NodeJS.Timeout | null = null;
  private saveRetryHandle: NodeJS.Timeout | null = null;
  private lastSavedState: RootState | null = null;
  // Redux preserves the archive array identity until another block is sealed.
  private savedArchive?: { blocks: string[]; ids: string[] };
  /**
   * The exact state object last written, kept only to answer "has anything
   * changed?" in O(1).
   *
   * Redux hands back the same root object when no reducer produced a new one, so
   * an identity check settles the common case without walking the state at all.
   * That matters because the walk is not cheap on a big save: a deep compare of a
   * mid-tournament state measured 232ms, and it ran every ten seconds.
   */
  private lastSavedStateRef: RootState | null = null;
  private isInitialized = false;
  private store: EnhancedStore<RootState> | null = null;

  private onSaveSuccess?: () => void;
  private onSaveError?: (error: Error) => void;
  private onLoadSuccess?: (state: RootState) => void;
  private onLoadError?: (details: SaveLoadErrorDetails) => void;
  private onInitialized?: (loadedState: RootState | null) => void;
  private rawSaveDataForFailure: string | undefined;

  constructor(options: SaveManagerOptions) {
    this.saveName = options.saveName;
    this.saveInterval = options.saveInterval || 10000; // 10 seconds default
    this.store = options.store;
    this.onSaveSuccess = options.onSaveSuccess;
    this.onSaveError = options.onSaveError;
    this.onLoadSuccess = options.onLoadSuccess;
    this.onLoadError = options.onLoadError;
    this.onInitialized = options.onInitialized;

    // Ensure we save on window close
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => {
        this.saveIfChanged();
      });
    }
  }

  /**
   * Start the periodic save interval
   * Called after initialization is complete
   */
  startPeriodicSave(): void {
    if (this.saveIntervalHandle) {
      return; // Already started
    }

    this.saveIntervalHandle = setInterval(() => {
      this.saveIfChanged();
    }, this.saveInterval);
  }

  /**
   * Stop the periodic save interval
   */
  stopPeriodicSave(): void {
    if (this.saveIntervalHandle) {
      clearInterval(this.saveIntervalHandle);
      this.saveIntervalHandle = null;
    }
  }

  /**
   * Initialize the save manager by loading existing save data
   */
  async initialize(): Promise<RootState | null> {
    if (this.isInitialized) {
      return this.lastSavedState;
    }

    try {
      const savedData = await this.loadWithTimeout();
      this.lastSavedState = savedData;
      this.isInitialized = true;

      if (savedData && this.onLoadSuccess) {
        this.onLoadSuccess(savedData);
      }

      if (this.onInitialized) {
        this.onInitialized(savedData);
      }

      // Start periodic saves after initialization
      this.startPeriodicSave();
      this.rawSaveDataForFailure = undefined;

      return savedData;
    } catch (error) {
      console.error('Failed to initialize save manager:', error);
      const loadError = error instanceof Error ? error : new Error(String(error));
      this.onLoadError?.({ error: loadError, saveData: this.rawSaveDataForFailure });
      this.isInitialized = true; // Mark as initialized even on error
      this.startPeriodicSave(); // Still start saving
      return null;
    }
  }

  private async loadWithTimeout(): Promise<RootState | null> {
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;

    try {
      return await Promise.race([
        this.loadFromDisk(),
        new Promise<never>((_, reject) => {
          timeoutHandle = setTimeout(() => {
            reject(
              new Error(`Save loading timed out after ${SAVE_LOAD_TIMEOUT_MS / 1000} seconds`),
            );
          }, SAVE_LOAD_TIMEOUT_MS);
        }),
      ]);
    } finally {
      if (timeoutHandle !== undefined) {
        clearTimeout(timeoutHandle);
      }
    }
  }

  /**
   * Check if state has changed and save if needed
   * This is called periodically by the interval
   */
  private saveIfChanged(): void {
    if (!this.store) {
      return;
    }

    // Get fresh state directly from Redux store
    const currentState: RootState = this.store.getState();

    // Don't save if character hasn't been created yet
    if (!currentState.newGame.characterCreated) {
      return;
    }

    // Nothing dispatched since the last write, so the state object is the very one
    // already on disk. Redux only produces a new root when a reducer changed
    // something, so this settles an idle tick without touching the state at all.
    if (this.lastSavedStateRef === currentState) {
      return;
    }

    // Check if state has actually changed since last save
    if (this.lastSavedState && isEqual(currentState, this.lastSavedState)) {
      this.lastSavedStateRef = currentState;
      return; // No changes, skip save
    }

    // State has changed, perform save
    this.performSave(currentState);
  }

  /**
   * Perform the actual save operation, retrying up to 3 times with backoff.
   * Only calls onSaveError after all retries have been exhausted.
   */
  private performSave(state: RootState, attempt = 1): void {
    const maxAttempts = 3;
    this.saveToDisk(state)
      .then(() => {
        this.lastSavedState = state;
        this.lastSavedStateRef = state;
        if (this.onSaveSuccess) {
          this.onSaveSuccess();
        }
      })
      .catch((error) => {
        console.error(`Failed to save (attempt ${attempt}/${maxAttempts}):`, error);
        if (attempt < maxAttempts) {
          // Delay before next retry: 2s before attempt 2, 4s before attempt 3
          const backoffMs = attempt * 2000;
          this.saveRetryHandle = setTimeout(() => {
            this.saveRetryHandle = null;
            this.performSave(state, attempt + 1);
          }, backoffMs);
        } else {
          if (this.onSaveError) {
            this.onSaveError(error as Error);
          }
        }
      });
  }

  /**
   * Force an immediate save
   */
  async forceSave(reason: string): Promise<void> {
    if (!this.store) {
      return;
    }

    const currentState: RootState = this.store.getState();

    if (!currentState.newGame.characterCreated) {
      return;
    }

    console.log(`Forcing immediate save: ${reason}`);
    await this.saveToDisk(currentState);
    this.lastSavedState = currentState;
    this.lastSavedStateRef = currentState;
  }

  /**
   * Get the current state (for compatibility)
   * @deprecated Use store.getState() directly instead
   */
  getCurrentState(): RootState | null {
    return this.store ? this.store.getState() : null;
  }

  /**
   * Update state (for compatibility - now a no-op since we get state from store)
   * @deprecated No longer needed, state is fetched from store on each save
   */
  updateState(_newState: RootState): void {
    // No-op: We now get state directly from store during saves
  }

  /**
   * Save state to disk via Electron IPC
   * Updates lastPlayed directly on the state before serialization so the
   * saved data reflects the actual save time, not Redux state timing.
   */
  private async saveToDisk(state: RootState): Promise<void> {
    if (!window.myFS?.writeSave) {
      throw new Error('Electron IPC not available');
    }

    // Create a shallow copy of state to avoid mutating the frozen Redux state.
    // lastPlayed must be updated before serialization so the save file reflects the actual save time.
    const archive = state.sect.populationEventArchive;
    const saved = this.savedArchive;
    const reuseBlocks = saved && saved.blocks === archive;
    const sect = reuseBlocks
      ? { ...state.sect, populationEventArchive: undefined, populationEventBlocks: saved.ids }
      : state.sect;
    const stateCopy = { ...state, sect, newGame: { ...state.newGame, lastPlayed: Date.now() } };

    let saveData: string;
    try {
      // Not parsed back to validate: JSON.stringify either produces parseable JSON
      // or throws (a cycle, a BigInt, a toJSON that throws), so the round trip only
      // ever confirmed what the line above already guaranteed. It was not free.
      // Parsing a mid-tournament save built a second copy of the entire state, 57 MB
      // of throwaway objects on top of the 43 MB string, every ten seconds.
      saveData = JSON.stringify(stateCopy);
    } catch (error) {
      console.error('Failed to serialize save data:', error);
      throw new Error(
        'Failed to serialize save data: ' +
          (error instanceof Error ? error.message : 'Unknown error'),
      );
    }

    try {
      if (archive?.length && !reuseBlocks) {
        const ids = await window.myFS.writeSaveWithHistory(this.saveName, saveData);
        if (!ids) throw new Error('Failed to persist sect history');
        this.savedArchive = { blocks: archive, ids };
        return;
      }
      const success = await window.myFS.writeSave(this.saveName, saveData);

      if (!success) {
        throw new Error('Failed to write save file - IPC returned false');
      }
    } catch (error) {
      console.error('IPC writeSave failed:', error);
      throw new Error(
        'IPC writeSave failed: ' + (error instanceof Error ? error.message : 'Unknown error'),
      );
    }
  }

  /**
   * Load state from disk via Electron IPC
   * Handles version migration when loading saves
   */
  private async loadFromDisk(): Promise<RootState | null> {
    this.rawSaveDataForFailure = undefined;
    if (!window.myFS?.readSave) {
      throw new Error('Save storage is unavailable');
    }

    let loadStage = 'reading the save file';
    try {
      const saveData = await window.myFS.readSave(this.saveName);
      if (!saveData) {
        return null; // No save file exists
      }

      this.rawSaveDataForFailure = saveData;
      loadStage = 'parsing the save file';
      const parsedSave = parseSaveData(saveData);
      const parsedState = parsedSave.state;
      if (parsedSave.repairedData) {
        this.rawSaveDataForFailure = parsedSave.repairedData;

        try {
          const saved = await window.myFS.writeSave?.(this.saveName, JSON.stringify(parsedState));
          if (!saved) {
            throw new Error('Save storage did not confirm the repaired file write');
          }
        } catch (repairWriteError) {
          console.error('Failed to persist repaired save data:', repairWriteError);
        }
      }

      // Check if version migration is needed
      if (parsedState.version && window.app?.getVersion) {
        loadStage = 'checking the save version';
        const currentVersion = await window.app.getVersion();
        loadStage = 'migrating the save';
        const migratedState = await migrateVersion(parsedState, currentVersion);

        // Only proceed if migration actually changed something
        if (migratedState && !isEqual(migratedState, parsedState)) {
          console.log(
            `Migrating save ${this.saveName} from version ${parsedState.version.version} to ${currentVersion}`,
          );

          // Create backup of original save
          loadStage = 'backing up the original save';
          const backupFolder = getBackupFolderName(parsedState);
          const backupSaved = await window.myFS?.writeSaveBackup(
            backupFolder,
            'v' + parsedState.version.version.replaceAll('.', '_') + '.json',
            JSON.stringify(parsedState),
          );
          if (!backupSaved) {
            throw new Error('Could not back up the original save before migration');
          }

          // Save the migrated state back to file
          loadStage = 'writing the migrated save';
          const saveDataString = JSON.stringify(migratedState);
          await window.myFS.writeSave(this.saveName, saveDataString);

          return migratedState;
        }
      }

      return parsedState;
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      const loadError = new Error(`Failed while ${loadStage}: ${reason}`, { cause: error });
      console.error('Failed to load save data:', loadError);
      throw loadError;
    }
  }

  /**
   * Clean up resources
   */
  destroy(): void {
    this.stopPeriodicSave();

    if (this.saveRetryHandle) {
      clearTimeout(this.saveRetryHandle);
      this.saveRetryHandle = null;
    }

    // Force final save
    this.forceSave('Final save before destroy').catch(console.error);
  }

  /**
   * Get save statistics
   */
  getSaveStats() {
    return {
      saveName: this.saveName,
      isInitialized: this.isInitialized,
      hasPeriodicSave: this.saveIntervalHandle !== null,
    };
  }
}
