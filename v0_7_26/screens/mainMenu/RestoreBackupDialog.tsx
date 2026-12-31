import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Divider, Typography } from '@mui/material';
import React, { useContext, useEffect, useState } from 'react';
import uuid from 'v4-uuid';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { AppVersionContext } from '../../components/contexts/appVersion/AppVersionContext';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import type { RootState } from '../../store';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { migrateVersion } from '../../util/versionMigrator';
import { MainMenuScreenProps, renderMillis } from './saveUtils';

interface RestoreBackupDialogProps extends MainMenuScreenProps {
  backups: { name: string; lastModified: number }[];
  loadSaves: () => Promise<void>;
  onClose: () => void;
}

export const RestoreBackupDialog: React.FC<RestoreBackupDialogProps> = ({
  backups,
  loadSaves,
  onClose,
  setSave,
}) => {
  const playSfx = usePlaySfx();
  const appVersionContext = useContext(AppVersionContext);

  const [selectedBackup, setSelectedBackup] = useState<string | undefined>(undefined);
  const [selectedBackups, setSelectedBackups] = useState<
    { name: string; data: RootState; lastModified: number }[]
  >([]);
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [importError, setImportError] = useState<string | null>(null);

  const loadSelectedBackups = async () => {
    setSelectedBackups([]);
    if (window.myFS && selectedBackup) {
      const backups = await window.myFS.discoverSaveBackups(selectedBackup);

      // discoverSaveBackups now returns { name, metadata } objects with pre-extracted metadata
      const withData: { name: string; data: RootState; lastModified: number }[] = [];
      for (const backup of backups) {
        // If metadata is available, construct a minimal RootState-like object for display
        if (backup.metadata) {
          const meta = backup.metadata;
          withData.push({
            name: backup.name,
            lastModified: backup.lastModified,
            data: {
              player: {
                player: {
                  realm: meta.realm,
                  realmProgress: meta.realmProgress,
                },
              },
              newGame: {
                playtime: meta.playtime,
                lastPlayed: meta.lastPlayed,
                createdAt: meta.createdAt,
              },
            } as RootState,
          });
        } else {
          // Fallback: read full backup file if metadata is missing
          const json = await window.myFS.readSaveBackup(selectedBackup, backup.name);
          const parsed = JSON.parse(json);
          withData.push({
            name: backup.name,
            lastModified: backup.lastModified,
            data: parsed,
          });
        }
      }

      setSelectedBackups(withData.sort((a, b) => b.lastModified - a.lastModified));
    }
  };

  useEffect(() => {
    loadSelectedBackups();
  }, [selectedBackup]);

  return (
    <GameDialog
      id="main-menu-restore-backup"
      showBackdrop
      onClose={onClose}
      title={t('Restore save from backup')}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          mt: 5,
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              flexBasis: 0,
              position: 'relative',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                overflow: 'auto',
              }}
            >
              {backups
                .sort((a, b) => b.lastModified - a.lastModified)
                .map((e) => {
                  const split = e.name.split('_');
                  const time = split[split.length - 1];

                  // Use the actual modified timestamp instead of parsing from filename
                  const rawDate = new Date(e.lastModified);
                  const date = rawDate.toLocaleDateString() + ' ' + rawDate.toLocaleTimeString();

                  // Extract character name from backup folder name
                  const name = e.name.replace('_' + time, '');

                  return (
                    <Box
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedBackup(e.name)}
                      style={cssVariableStyle({
                        '--afnm-restorebackupdialog-5-0':
                          e.name === selectedBackup ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.1)',
                        '--afnm-restorebackupdialog-5-1':
                          e.name === selectedBackup ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.2)',
                      })}
                      sx={{
                        px: 1,
                        py: 2,
                        display: 'flex',
                        background: 'var(--afnm-restorebackupdialog-5-0)',
                        cursor: 'pointer',

                        '&:hover': {
                          background: 'var(--afnm-restorebackupdialog-5-1)',
                        },
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '120%',
                          fontWeight: 600,
                        }}
                      >
                        {name}
                      </Typography>
                      <Box
                        sx={{
                          flexGrow: 1,
                        }}
                      />
                      <Typography
                        sx={{
                          fontSize: '100%',
                          fontWeight: 600,
                          opacity: 0.7,
                        }}
                      >
                        {date}
                      </Typography>
                    </Box>
                  );
                })}
            </Box>
          </Box>
          <Divider orientation="vertical" sx={{ mx: 1 }} />
          <Box
            sx={{
              flexGrow: 1,
              flexBasis: 0,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {selectedBackup && (
              <GameButton onClick={() => window.myFS?.exportSave(selectedBackup)} sx={{ mb: 1 }}>
                {t('Export')}
              </GameButton>
            )}
            <GameButton
              onClick={async () => {
                try {
                  setIsImporting(true);
                  setImportError(null);
                  playSfx('Select');

                  // Import save directly without creating backup folders
                  const result = await window.myFS?.importSaveDirect();
                  if (result?.success && result.saveData) {
                    const parsedState = JSON.parse(result.saveData);

                    // Update creation time and migrate if needed
                    let state = { ...parsedState };
                    // Stamp both timestamps: the saves list sorts on `lastPlayed ?? createdAt`,
                    // so leaving the imported save's old lastPlayed would bury it in the list.
                    state.newGame.createdAt = Date.now();
                    state.newGame.lastPlayed = Date.now();
                    const migratedState = await migrateVersion(state, appVersionContext.version);
                    if (migratedState) {
                      state = migratedState;
                    }

                    // Create a new save file directly
                    const saveName = uuid();
                    await window.myFS?.writeSave(saveName, JSON.stringify(state));

                    console.log(t('Created save from import: {saveName}', { saveName }));

                    // Refresh the saves list to show the newly created save
                    await loadSaves();
                    playSfx('Confirm');
                    onClose();
                  } else if (result?.error) {
                    console.error('Import failed:', result.error);
                    setImportError(result.error);
                    playSfx('Failed');
                  }
                } catch (error) {
                  console.error('Import error:', error);
                  setImportError('An unexpected error occurred during import');
                  playSfx('Failed');
                } finally {
                  setIsImporting(false);
                }
              }}
              sx={{ mb: 1 }}
              disabled={isImporting}
            >
              {isImporting ? t('Importing...') : t('Import')}
            </GameButton>
            {importError && (
              <Box sx={{ background: 'rgba(180,0,0,0.2)', p: 1, borderRadius: 1, mb: 1 }}>
                <Typography
                  color="error"
                  sx={{
                    fontSize: '90%',
                  }}
                >
                  {t('Import failed: {error}', { error: importError })}
                </Typography>
              </Box>
            )}
            <Box
              sx={{
                position: 'relative',
                flexGrow: 1,
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                  overflow: 'auto',
                }}
              >
                {selectedBackups.map((e) => {
                  const name = e.name.replace('.json', '');

                  return (
                    <Box
                      role="button"
                      tabIndex={0}
                      onClick={async () => {
                        if (!selectedBackup) {
                          console.error('No backup folder selected');
                          return;
                        }

                        // Read the full backup file (e.data may be a minimal stub from metadata)
                        const fullBackupData = await window.myFS?.readSaveBackup(
                          selectedBackup,
                          e.name,
                        );
                        if (!fullBackupData) {
                          console.error('Failed to read backup file');
                          playSfx('Failed');
                          return;
                        }

                        // Close the dialog
                        setSelectedBackup(undefined);
                        setSelectedBackups([]);
                        onClose();

                        // Create a unique save name for the restored save
                        const saveName = uuid();

                        let state: RootState = JSON.parse(fullBackupData);
                        state.newGame.createdAt = Date.now();
                        state.newGame.lastPlayed = Date.now();
                        const newState = await migrateVersion(state, appVersionContext.version);
                        if (newState) {
                          state = newState;
                        }

                        // Save to the new file-based system
                        if (window.myFS?.writeSave) {
                          await window.myFS.writeSave(saveName, JSON.stringify(state));
                        }

                        await loadSaves();
                        playSfx('Confirm');

                        // Load the newly restored save
                        setSave(saveName);
                      }}
                      sx={{
                        px: 1,
                        py: 2,
                        display: 'flex',
                        background: 'rgba(0,0,0,0.1)',
                        cursor: 'pointer',

                        '&:hover': {
                          background: 'rgba(0,0,0,0.2)',
                        },
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '120%',
                          fontWeight: 600,
                          flexGrow: 1,
                          flexBasis: 0,
                        }}
                      >
                        {name}
                      </Typography>
                      <Typography>
                        {t(
                          `${realmToName[e.data.player.player.realm]} (${realmToTier[e.data.player.player.realm]}) ${e.data.player.player.realmProgress}`,
                        )}
                      </Typography>
                      <Box
                        sx={{
                          flexGrow: 1,
                        }}
                      />
                      <Typography
                        sx={{
                          fontSize: '100%',
                          fontWeight: 600,
                          opacity: 0.7,
                        }}
                      >
                        {renderMillis(e.data.newGame.playtime)}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </GameDialog>
  );
};
