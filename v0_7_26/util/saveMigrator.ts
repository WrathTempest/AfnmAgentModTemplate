/**
 * Save Migration Utility
 *
 * Migrates existing IndexedDB saves to the new file-based save system.
 * This migration only runs once and preserves the original IndexedDB saves.
 */

import { openDB } from 'idb';
import type { RootState } from '../store';

const MIGRATION_FLAG_KEY = 'save_migration_completed';

interface MigrationResult {
  success: boolean;
  migratedCount: number;
  errors: string[];
}

export class SaveMigrator {
  private static instance: SaveMigrator;
  private hasRunMigration = false;

  private constructor() {}

  static getInstance(): SaveMigrator {
    if (!SaveMigrator.instance) {
      SaveMigrator.instance = new SaveMigrator();
    }
    return SaveMigrator.instance;
  }

  /**
   * Check if migration has already been completed
   */
  private isMigrationCompleted(): boolean {
    try {
      return localStorage.getItem(MIGRATION_FLAG_KEY) === 'true';
    } catch {
      return false;
    }
  }

  /**
   * Mark migration as completed
   */
  private markMigrationCompleted(): void {
    try {
      localStorage.setItem(MIGRATION_FLAG_KEY, 'true');
    } catch (error) {
      console.error('Failed to mark migration as completed:', error);
    }
  }

  /**
   * Generate a unique save name for migrated saves
   */
  private generateSaveName(playerName: string, createdAt: number): string {
    const sanitizedName = playerName.replace(/[^a-zA-Z0-9\s]/g, '').trim();
    return `${sanitizedName}_${createdAt}`.replace(/\s+/g, '_');
  }

  /**
   * Migrate a single IndexedDB save to file-based system
   */
  private async migrateSingleSave(
    dbName: string,
    dbVersion?: number,
  ): Promise<{ success: boolean; saveName?: string; error?: string }> {
    try {
      console.log(`Migrating save: ${dbName}`);

      // Open the IndexedDB
      const db = await openDB(dbName, dbVersion);
      const storeName = 'savedata'; // This matches the original store name
      const rootKey = 'root';

      // Check if the required object store exists
      if (!db.objectStoreNames.contains(storeName)) {
        db.close();
        return {
          success: false,
          error: `Object store '${storeName}' not found in database '${dbName}'`,
        };
      }

      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const storeKey = 'persist:' + rootKey;

      // Get the save data
      const saveData: RootState = await store.get(storeKey);

      if (!saveData) {
        db.close();
        return {
          success: false,
          error: `No save data found with key '${storeKey}' in database '${dbName}'`,
        };
      }

      // Generate a unique save name based on player data
      let playerName = 'Unknown Player';
      let createdAt = Date.now();

      try {
        if (saveData.newGame?.characterCreated && saveData.player?.player) {
          const playerData = saveData.player.player;
          playerName = `${playerData.forename} ${playerData.surname}`.trim();
        } else if (saveData.newGame) {
          playerName = `${saveData.newGame.forename} ${saveData.newGame.surname}`.trim();
        }

        createdAt = saveData.newGame?.createdAt || Date.now();
      } catch (error) {
        console.warn('Failed to extract player name from save data:', error);
      }

      const saveName = this.generateSaveName(playerName, createdAt);

      // Check if a file with this name already exists
      if (window.myFS?.readSave) {
        const existingSave = await window.myFS.readSave(saveName);
        if (existingSave) {
          db.close();
          console.log(`Save ${saveName} already exists, skipping migration`);
          return { success: true, saveName }; // Consider this a success since save exists
        }
      }

      // Write to the new file-based system
      if (!window.myFS?.writeSave) {
        db.close();
        return { success: false, error: 'File system API not available' };
      }

      const saveDataString = JSON.stringify(saveData);
      const writeSuccess = await window.myFS.writeSave(saveName, saveDataString);

      db.close();

      if (writeSuccess) {
        console.log(`Successfully migrated save '${dbName}' to '${saveName}'`);
        return { success: true, saveName };
      } else {
        return { success: false, error: 'Failed to write migrated save to file system' };
      }
    } catch (error) {
      console.error(`Error migrating save ${dbName}:`, error);
      return {
        success: false,
        error:
          (error instanceof Error ? error.message : String(error)) ||
          'Unknown error during migration',
      };
    }
  }

  /**
   * Perform the full migration from IndexedDB to file-based saves
   */
  async migrateSaves(): Promise<MigrationResult> {
    // Check if we've already run this migration
    if (this.hasRunMigration || this.isMigrationCompleted()) {
      console.log('Save migration already completed, skipping');
      return { success: true, migratedCount: 0, errors: [] };
    }

    console.log('Starting save migration from IndexedDB to file-based system...');

    const result: MigrationResult = {
      success: true,
      migratedCount: 0,
      errors: [],
    };

    try {
      // Discover all IndexedDB databases
      const databases = await indexedDB.databases();
      console.log(`Found ${databases.length} IndexedDB databases`);

      for (const dbEntry of databases) {
        const dbName = dbEntry.name;
        if (!dbName) {
          continue;
        }

        // Skip known non-save databases (you might want to add more filters here)
        if (dbName.includes('devtools') || dbName.includes('cache')) {
          continue;
        }

        try {
          const migrationResult = await this.migrateSingleSave(dbName, dbEntry.version);

          if (migrationResult.success) {
            result.migratedCount++;
            console.log(`✓ Migrated: ${dbName} → ${migrationResult.saveName}`);
          } else {
            result.errors.push(`${dbName}: ${migrationResult.error}`);
            console.warn(`✗ Failed to migrate ${dbName}: ${migrationResult.error}`);
          }
        } catch (error) {
          const errorMessage = `Unexpected error migrating ${dbName}: ${error instanceof Error ? error.message : String(error)}`;
          result.errors.push(errorMessage);
          console.error(errorMessage);
        }
      }

      // Mark migration as completed even if some saves failed
      // This prevents repeated migration attempts
      this.markMigrationCompleted();
      this.hasRunMigration = true;

      if (result.errors.length > 0) {
        result.success = false;
        console.warn(`Migration completed with ${result.errors.length} errors`);
      } else {
        console.log(`Migration completed successfully. Migrated ${result.migratedCount} saves.`);
      }
    } catch (error) {
      result.success = false;
      result.errors.push(
        `Fatal migration error: ${error instanceof Error ? error.message : String(error)}`,
      );
      console.error('Fatal error during save migration:', error);
    }

    return result;
  }

  /**
   * Reset migration flag (for testing purposes)
   */
  resetMigrationFlag(): void {
    try {
      localStorage.removeItem(MIGRATION_FLAG_KEY);
      this.hasRunMigration = false;
      console.log('Migration flag reset');
    } catch (error) {
      console.error('Failed to reset migration flag:', error);
    }
  }
}
