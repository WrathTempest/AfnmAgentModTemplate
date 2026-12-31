import { useContext, useEffect, useRef, useState } from 'react';
import { MusicManagerContext } from '../../components/audio/AudioManagerContext';
import { ModLoaderContext } from '../../mod/ModLoaderContext';
import { musicMap } from '../../data/audio/music';
import type { RootState } from '../../store';
import { PlayerEntity } from '../../types/entity';
import type { Save, SaveMod } from '../../types/mod';
import { Realm, RealmProgress } from '../../types/realm';
import { determineCurrentScreen } from '../../util/determineCurrentScreen';
import { getActivePlayerPosePack } from '../../util/getPlayerImages';
import { SaveMigrator } from '../../util/saveMigrator';
import { t } from '../../util/translation';
import { preloadWorldMapTerrainForLocation } from '../worldMap/preloadWorldMapTerrainForLocation';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { locationMap } from '../../data/locations/locations';
import { preloadLocationArt } from '../../util/preloadLocationArt';
import { preloadPlayerCustomImages } from '../../util/preloadPlayerCustomImages';
import { parseSaveData } from '../../util/repairMalformedSave';

const persistRepairedSave = async (saveName: string, saveData: RootState): Promise<void> => {
  try {
    const saved = await window.myFS?.writeSave?.(saveName, JSON.stringify(saveData));
    if (!saved) {
      throw new Error('Save storage did not confirm the repaired file write');
    }
  } catch (error) {
    console.error(`Failed to persist repaired save "${saveName}":`, error);
  }
};

/**
 * Normalizes the raw `mods` field from save metadata into `SaveMod[]`.
 * Legacy saves (pre-v0.7.0) only persisted the mod id as a plain string;
 * wrap each into a `SaveMod` so the type contract is upheld without losing
 * any existing data. Newer saves already carry `{ id, name }` objects and
 * pass through unchanged.
 */
const normalizeSaveMods = (rawMods: unknown): SaveMod[] => {
  if (!Array.isArray(rawMods)) return [];
  return rawMods.map((entry) =>
    typeof entry === 'string' ? { id: entry, name: '' } : (entry as SaveMod),
  );
};

export interface MainMenuSaves {
  saves: Save[];
  savesLoaded: boolean;
  menuReady: boolean;
  backups: { name: string; lastModified: number }[];
  previewPlayerData: PlayerEntity | null;
  setPreviewPlayerData: (data: PlayerEntity | null) => void;
  deleted: Set<string>;
  markDeleted: (dbName: string) => void;
  loadSaves: () => Promise<void>;
  loadBackups: () => Promise<void>;
}

export const useMainMenuSaves = (): MainMenuSaves => {
  const audioManager = useContext(MusicManagerContext);
  const modLoaderContext = useContext(ModLoaderContext);
  const vfxContext = useContext(VfxContext);
  const vfxQualityRef = useRef(vfxContext.quality);

  const [saves, setSaves] = useState<Save[]>([]);
  const [savesLoaded, setSavesLoaded] = useState<boolean>(false);
  const [backups, setBackups] = useState<{ name: string; lastModified: number }[]>([]);
  const [backupsLoaded, setBackupsLoaded] = useState(false);
  const [previewLoadedFor, setPreviewLoadedFor] = useState<{
    saves: Save[];
    backups: { name: string; lastModified: number }[];
  } | null>(null);
  const [deleted, setDeleted] = useState<Set<string>>(new Set());
  const [previewPlayerData, setPreviewPlayerData] = useState<PlayerEntity | null>(null);
  // Readiness gates the first menu paint only. Keep it mounted through refreshes
  // so the app-level loading screen cannot flash through after deleting a save.
  const [menuInitialized, setMenuInitialized] = useState(false);
  const [, setIsMigrating] = useState<boolean>(false);
  const [, setMigrationMessage] = useState<string>('');

  const loadBackups = async () => {
    try {
      if (window.myFS) {
        setBackups(await window.myFS.discoverSaveBackupFolders());
      }
    } catch (error) {
      console.error('Error loading save backups:', error);
    } finally {
      setBackupsLoaded(true);
    }
  };

  const loadPreviewPlayerData = async (): Promise<PlayerEntity | null> => {
    if (saves.length > 0 && window.myFS?.readSave) {
      try {
        const mostRecentSave = saves[0];
        const mostRecentTimestamp = saves[0].lastPlayed ?? saves[0].createdAt;

        // Check if any backup saves are newer than the most recent regular save
        if (backups.length > 0) {
          const newestBackup = backups.reduce((prev, current) =>
            current.lastModified > prev.lastModified ? current : prev,
          );

          if (newestBackup.lastModified > mostRecentTimestamp) {
            // Load preview from the newest backup instead
            // discoverSaveBackups now returns { name, metadata } objects
            const backupFiles = await window.myFS.discoverSaveBackups(newestBackup.name);
            if (backupFiles.length > 0) {
              // Find the most recent backup file using metadata (no need to read full files)
              let newestBackupFile = backupFiles[0];
              let newestTimestamp =
                backupFiles[0].metadata?.lastPlayed ?? backupFiles[0].metadata?.createdAt ?? 0;

              for (const file of backupFiles) {
                const timestamp = file.metadata?.lastPlayed ?? file.metadata?.createdAt ?? 0;
                if (
                  timestamp > newestTimestamp ||
                  (timestamp === newestTimestamp &&
                    file.lastModified > newestBackupFile.lastModified)
                ) {
                  newestTimestamp = timestamp;
                  newestBackupFile = file;
                }
              }

              // Only load the full backup data for the newest one (needed for player preview image)
              const backupDataString = await window.myFS.readSaveBackup(
                newestBackup.name,
                newestBackupFile.name,
              );
              if (backupDataString) {
                const { state: saveData } = parseSaveData(backupDataString);
                if (saveData.newGame.characterCreated && saveData.player?.player) {
                  return saveData.player.player;
                }
              }
            }
          }
        }

        // If no newer backup, use the regular save
        const saveDataString = await window.myFS.readSave(mostRecentSave.dbName);
        if (saveDataString) {
          const parsedSave = parseSaveData(saveDataString);
          const saveData = parsedSave.state;
          if (parsedSave.repairedData) {
            await persistRepairedSave(mostRecentSave.dbName, saveData);
          }
          if (saveData.newGame.characterCreated && saveData.player?.player) {
            return saveData.player.player;
          }
        }
      } catch (error) {
        console.error('Error loading preview player data:', error);
      }
    }
    return null;
  };

  const loadSaves = async () => {
    setSavesLoaded(false);
    const saves: Save[] = [];

    if (!window.myFS?.listSaves) {
      console.error('File system API not available');
      await loadBackups();
      setSavesLoaded(true);
      return;
    }

    try {
      // Run save migration before loading saves
      setIsMigrating(true);
      setMigrationMessage('Checking for saves to migrate...');

      const migrator = SaveMigrator.getInstance();
      const migrationResult = await migrator.migrateSaves();

      if (migrationResult.migratedCount > 0) {
        console.log(
          t('Migrated {count} saves from IndexedDB', { count: migrationResult.migratedCount }),
        );
        setMigrationMessage(
          t('Successfully migrated {count} [[{count} | 1 : save | saves]] to the new system', {
            count: migrationResult.migratedCount,
          }),
        );
        // Show message for a few seconds
        setTimeout(() => {
          setIsMigrating(false);
          setMigrationMessage('');
        }, 3000);
      } else {
        setIsMigrating(false);
        setMigrationMessage('');
      }

      if (migrationResult.errors.length > 0) {
        console.warn('Migration errors:', migrationResult.errors);
      }

      const saveMetadataList = await window.myFS.listSaves();

      for (const saveMeta of saveMetadataList) {
        try {
          // Use metadata if available (fast path - no need to read full save file)
          if (saveMeta.metadata) {
            const meta = saveMeta.metadata;
            let icon = '';
            if (
              meta.characterCreated &&
              meta.sex !== undefined &&
              (meta.imageId !== undefined || meta.imageIndex !== undefined)
            ) {
              icon = getActivePlayerPosePack(
                meta.sex as 'male' | 'female',
                meta.imageIndex,
                meta.customImagePath,
                undefined,
                {},
                undefined,
                meta.imageId,
              ).idle;
            }

            saves.push({
              dbName: saveMeta.name,
              playerName: meta.playerName,
              forename: meta.forename,
              surname: meta.surname,
              icon: icon,
              realm: meta.realm as Realm,
              realmProgress: meta.realmProgress as RealmProgress,
              age: meta.age,
              createdAt: meta.createdAt,
              lastPlayed: meta.lastPlayed,
              playtime: meta.playtime,
              version: meta.version,
              mods: normalizeSaveMods(meta.mods),
              location: meta.location,
              screen: meta.screen,
              expeditionName: meta.expeditionName,
            });
            continue;
          }

          // Fallback: read full save file if metadata is missing (legacy saves)
          const saveDataString = await window.myFS.readSave(saveMeta.name);
          if (!saveDataString) {
            continue;
          }

          const parsedSave = parseSaveData(saveDataString);
          const saveData = parsedSave.state;
          if (parsedSave.repairedData) {
            await persistRepairedSave(saveMeta.name, saveData);
          }

          if (!saveData.version) {
            continue;
          }

          const finalSaveData = saveData;

          if (!finalSaveData.newGame.characterCreated) {
            saves.push({
              dbName: saveMeta.name,
              playerName: [finalSaveData.newGame.forename, finalSaveData.newGame.surname]
                .filter(Boolean)
                .join(' '),
              forename: finalSaveData.newGame.forename,
              surname: finalSaveData.newGame.surname,
              icon: '',
              realm: 'mundane',
              realmProgress: 'Late',
              age: 19,
              createdAt: finalSaveData.newGame.createdAt ?? 0,
              lastPlayed: finalSaveData.newGame.lastPlayed,
              playtime: finalSaveData.newGame.playtime ?? 0,
              version: finalSaveData.version.version,
              mods: normalizeSaveMods(finalSaveData.mod?.activeMods),
            });
          } else {
            const playerData = finalSaveData.player.player;
            const currentLoc = finalSaveData.location?.current;
            saves.push({
              dbName: saveMeta.name,
              playerName: [playerData.forename, playerData.surname].filter(Boolean).join(' '),
              forename: playerData.forename,
              surname: playerData.surname,
              icon: getActivePlayerPosePack(
                playerData.sex,
                playerData.imageIndex,
                playerData.customImagePath,
                playerData.customImages,
                {},
                undefined,
                playerData.imageId,
              ).idle,
              realm: playerData.realm,
              realmProgress: playerData.realmProgress,
              age: playerData.socialStats.age,
              createdAt: finalSaveData.newGame.createdAt ?? 0,
              lastPlayed: finalSaveData.newGame.lastPlayed,
              playtime: finalSaveData.newGame.playtime ?? 0,
              version: finalSaveData.version.version,
              mods: normalizeSaveMods(finalSaveData.mod?.activeMods),
              location: currentLoc,
              screen: determineCurrentScreen(finalSaveData),
              expeditionName: finalSaveData.expedition?.name,
            });
          }
        } catch (error) {
          console.error(`Error loading save ${saveMeta.name}:`, error);
        }
      }

      if (saves.length > 0) {
        saves.sort((a, b) => (b.lastPlayed ?? b.createdAt) - (a.lastPlayed ?? a.createdAt));
        setSaves(saves);
      } else {
        setSaves([]);
      }
    } catch (error) {
      console.error('Error loading saves:', error);
    }

    await loadBackups();
    setSavesLoaded(true);
  };

  const markDeleted = (dbName: string) => {
    setDeleted((prev) => {
      const next = new Set<string>(prev);
      next.add(dbName);
      return next;
    });
  };

  useEffect(() => {
    loadSaves();
    audioManager.setBgm(musicMap.Sect);
    audioManager.setBgmOverride(undefined);
    audioManager.setAmbience(undefined);
  }, []);

  useEffect(() => {
    if (!savesLoaded || !backupsLoaded) return;
    let cancelled = false;
    loadPreviewPlayerData().then((player) => {
      if (cancelled) return;
      setPreviewPlayerData(player);
      setPreviewLoadedFor({ saves, backups });
    });
    return () => {
      cancelled = true;
    };
  }, [saves, backups, savesLoaded, backupsLoaded]);

  useEffect(() => {
    vfxQualityRef.current = vfxContext.quality;
  }, [vfxContext.quality]);

  useEffect(() => {
    if (previewPlayerData) {
      preloadPlayerCustomImages(previewPlayerData.customImagePath, previewPlayerData.customImages);
    }
  }, [previewPlayerData]);

  useEffect(() => {
    // Warm nearby terrain when the selected save changes. A graphics setting
    // change should not start unrelated texture downloads while the player is
    // using the menu; read the latest quality only when a new preload is needed.
    preloadWorldMapTerrainForLocation(saves[0]?.location, vfxQualityRef.current);
    const location = saves[0]?.location ? locationMap[saves[0].location] : undefined;
    if (location)
      void preloadLocationArt(location.locationArt ?? location.image).catch(() => undefined);
  }, [saves]);

  // Refresh saves and preview when mods finish loading
  // This fixes custom mod sprites not displaying on first startup
  useEffect(() => {
    if (modLoaderContext.loadedMods.length > 0) {
      // Clear preview to force PlayerImageComponent to unmount, so it remounts
      // fresh after loadSaves completes with the updated sprite registry
      setPreviewPlayerData(null);
      loadSaves();
    }
  }, [modLoaderContext.loadedMods]);

  const menuDataReady =
    savesLoaded &&
    backupsLoaded &&
    previewLoadedFor?.saves === saves &&
    previewLoadedFor.backups === backups;

  useEffect(() => {
    if (menuDataReady) {
      setMenuInitialized(true);
    }
  }, [menuDataReady]);

  return {
    saves,
    savesLoaded,
    menuReady: menuDataReady || menuInitialized,
    backups,
    previewPlayerData,
    setPreviewPlayerData,
    deleted,
    markDeleted,
    loadSaves,
    loadBackups,
  };
};
