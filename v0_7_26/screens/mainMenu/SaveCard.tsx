import { cssVariableStyle, inlineDimension } from '../../util/inlineStyles';
import { Box, CircularProgress, ClickAwayListener, Popper, Typography } from '@mui/material';
import { DeleteOutlined, FileDownload, History, WarningAmber } from '@mui/icons-material';
import { compare } from 'compare-versions';
import React, { useContext, useEffect, useState } from 'react';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { AppVersionContext } from '../../components/contexts/appVersion/AppVersionContext';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { useAnalytics } from '../../components/hooks/analytics/AnalyticsContext';
import { ThemeContext } from '../../components/contexts/theme/ThemeContext';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { locationMap } from '../../data/locations/locations';
import { ModLoaderContext } from '../../mod/ModLoaderContext';
import type { RootState } from '../../store';
import { ScreenType } from '../../types';
import type { Save } from '../../types/mod';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { migrateVersion, normalizeVersion } from '../../util/versionMigrator';
import {
  getSaveBackupFolderName,
  getScreenDisplayName,
  MainMenuScreenProps,
  renderMillis,
} from './saveUtils';

interface SaveCardProps extends MainMenuScreenProps {
  save: Save;
  setPromptDelete: (save: Save) => void;
}

export const SaveCard: React.FC<SaveCardProps> = ({ save: e, setSave, setPromptDelete }) => {
  const playSfx = usePlaySfx();
  const analytics = useAnalytics();
  const appVersionContext = useContext(AppVersionContext);
  const mods = useContext(ModLoaderContext);
  const { fontSize } = useContext(ThemeContext);

  // Scale the card height with the player's chosen font size so the typography
  // header (170% playerName, realm, location, playtime) and the action icon
  // row always fit inside the card. The base 190px height was tuned for the
  // default fontSize of 15; at larger sizes the header grows tall enough that
  // a fixed-height card would clip the action row (issue #7569).
  const BASE_FONT_SIZE = 15;
  const BASE_CARD_HEIGHT = 190;
  const cardHeight = Math.round(BASE_CARD_HEIGHT * (fontSize / BASE_FONT_SIZE));

  const [promptLoadSave, setPromptLoadSave] = useState<Save | undefined>(undefined);
  const [hasBackups, setHasBackups] = useState<boolean | null>(null);
  const [backupMenuOpen, setBackupMenuOpen] = useState<boolean>(false);
  const [backupMenuAnchor, setBackupMenuAnchor] = useState<HTMLElement | null>(null);
  const [backupList, setBackupList] = useState<
    { name: string; data: RootState; lastModified: number }[] | undefined
  >(undefined);

  // Backup existence is discovered lazily; probing on mount dropped the
  // load-game screen to 1-2 FPS for users with many saves (issue #11632).

  const loadSave = (save: Save) => {
    setSave(save.dbName);
    playSfx('Confirm');
    analytics.addDesignEvent(['load_game'], {
      realm: save.realm + ' ' + save.realmProgress,
      age: save.age,
    });
  };

  const loadBackupsForSave = async () => {
    if (!window.myFS || backupList) {
      return; // Already loaded
    }

    try {
      const backupFolderName = getSaveBackupFolderName(e);

      // discoverSaveBackups now returns { name, metadata } objects with pre-extracted metadata
      const backupFiles = await window.myFS.discoverSaveBackups(backupFolderName);
      if (backupFiles.length === 0) {
        setBackupList([]);
        setHasBackups(false);
        return;
      }

      const backupsWithData: { name: string; data: RootState; lastModified: number }[] = [];
      for (const file of backupFiles) {
        // Use metadata if available (fast path)
        if (file.metadata) {
          const meta = file.metadata;
          backupsWithData.push({
            name: file.name,
            lastModified: file.lastModified,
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
          const backupData = await window.myFS.readSaveBackup(backupFolderName, file.name);
          if (backupData) {
            const parsed: RootState = JSON.parse(backupData);
            backupsWithData.push({
              name: file.name,
              lastModified: file.lastModified,
              data: parsed,
            });
          }
        }
      }

      // Snapshot timestamps can match when several manual saves are made
      // during the same session. Use the file write time to order those saves.
      backupsWithData.sort((a, b) => {
        const aTime = a.data.newGame.lastPlayed ?? a.data.newGame.createdAt ?? 0;
        const bTime = b.data.newGame.lastPlayed ?? b.data.newGame.createdAt ?? 0;
        return b.lastModified - a.lastModified || bTime - aTime;
      });

      setBackupList(backupsWithData);
      setHasBackups(true);
    } catch (error) {
      console.error('Error loading backups for save:', error);
      setBackupList([]);
      setHasBackups(false);
    }
  };

  // Load backups lazily when the restore menu is opened
  useEffect(() => {
    if (backupMenuOpen) {
      loadBackupsForSave();
    }
  }, [backupMenuOpen]);

  const newer = compare(
    normalizeVersion(e.version),
    normalizeVersion(appVersionContext.version),
    '>',
  );
  // Saves persist each mod as `{ id, name }`, where `id` is the canonical
  // filename-based `modName` written by `LoadedModPersistor` and `name` is the
  // human-readable title from the mod's metadata. Prefer matching by id; if
  // that fails (e.g. legacy saves whose name was not preserved), fall back to
  // matching by name so a renamed mod file is still recognised.
  const missingMods = e.mods.filter((m) => {
    return !mods.loadedMods.some(
      (lm) => lm.modName === m.id || lm.name === m.name || lm.displayName === m.name,
    );
  });

  const frameColor = newer ? 'rgba(178,92,72,0.55)' : 'rgba(212,175,55,0.5)';

  return (
    <Box
      style={cssVariableStyle({
        '--afnm-savecard-0-0': `1px solid ${frameColor}`,
        '--afnm-savecard-0-1': `1px solid ${newer ? 'rgba(178,92,72,0.3)' : 'rgba(212,175,55,0.28)'}`,
        height: inlineDimension(cardHeight),
      })}
      sx={{
        display: 'flex',
        width: '408px',
        position: 'relative',
        background: `rgba(20,14,9,0.97)`,
        border: 'var(--afnm-savecard-0-0)',
        borderRadius: '6px',
        overflow: 'hidden',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',

        // inner gold hairline frame (matches GameButton plaque framing)
        '&::after': {
          content: '""',
          position: 'absolute',
          inset: '4px',
          border: 'var(--afnm-savecard-0-1)',
          borderRadius: '4px',
          pointerEvents: 'none',
          zIndex: 4,
        },
      }}
    >
      {/* Full-bleed portrait column */}
      <Box
        style={{
          opacity: newer ? 0.4 : 1,
        }}
        sx={{
          position: 'relative',
          flexShrink: 0,
          width: '128px',
        }}
      >
        <Box
          aria-hidden="true"
          component="img"
          src={e.icon}
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center top',
            pointerEvents: 'none',
          }}
        />
        {/* fade the portrait into the card body + base shadow */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,

            background: `
              linear-gradient(0deg, rgba(11,8,6,0.85) 0%, transparent 30%)
            `,

            pointerEvents: 'none',
          }}
        />
        {/* gold seam dividing portrait from content */}
        <Box
          sx={{
            position: 'absolute',
            top: '6px',
            bottom: '6px',
            right: '-1px',
            width: '2px',

            background:
              'linear-gradient(180deg, transparent, rgba(212,175,55,0.7) 20%, rgba(212,175,55,0.7) 80%, transparent)',

            boxShadow: '0 0 8px rgba(212,175,55,0.4)',
            pointerEvents: 'none',
          }}
        />
        {e.mods && e.mods.length > 0 && (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine sx={{ whiteSpace: 'pre-line' }}>
                  {t('{count} [[{count} | 1 : mod | mods]]:\n\n{mods}', {
                    count: e.mods.length,
                    mods: e.mods.map((m) => m.name || m.id).join('\n'),
                  })}
                </TooltipLine>
              </GameTooltipBox>
            )}
          >
            <Box
              sx={{
                position: 'absolute',
                top: 8,
                left: 8,
                background: 'rgba(10,7,5,0.9)',
                borderRadius: '3px',
                border: '1px solid rgba(212,175,55,0.55)',
                px: 0.75,
                whiteSpace: 'nowrap',
              }}
            >
              <Typography
                sx={{
                  fontWeight: 600,
                  color: '#e3c977',
                  fontSize: '85%',
                }}
              >
                {t('modded')}
              </Typography>
            </Box>
          </GameTooltip>
        )}
      </Box>
      {/* Load button overlaid across the base of the portrait */}
      <GameButton
        disabled={newer}
        fancyBorder
        sx={{
          position: 'absolute',
          left: '0px',
          bottom: '0px',
          width: '128px',
          minWidth: 0,
          zIndex: 5,
        }}
        onClick={() => {
          if (missingMods.length > 0) {
            playSfx('ChangeTab');
            setPromptLoadSave(e);
          } else {
            loadSave(e);
          }
        }}
      >
        {t('Load')}
        {missingMods.length > 0 && <WarningAmber sx={{ color: 'orange', ml: 1 }} />}
      </GameButton>
      {/* Content column */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          minWidth: 0,
          pl: 2,
          pr: 2,
          py: 1.75,
          color: '#efe3c4',
        }}
      >
        <Box
          style={{
            opacity: newer ? 0.4 : undefined,
          }}
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Typography
              noWrap
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '170%',
                color: '#f4e4bc',

                textShadow:
                  '-1px -1px 1px rgba(0,0,0,0.7), 1px 1px 2px rgba(0,0,0,0.85), 0 0 8px rgba(212,175,55,0.2)',
              }}
            >
              {e.playerName}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography sx={{ opacity: 0.45, flexShrink: 0 }}>{e.age}</Typography>
          </Box>

          {/* Realm line with cultivation-stage pips */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              mt: '-10px',
              mb: 0.5,
            }}
          >
            <Typography
              noWrap
              sx={{
                color: '#d4af37',
                fontWeight: 600,
                textShadow: '0 1px 2px rgba(0,0,0,0.8)',
              }}
            >
              {t(`${realmToName[e.realm]} (${realmToTier[e.realm]}) ${e.realmProgress}`)}
            </Typography>
          </Box>

          {e.location && (
            <Typography noWrap sx={{ opacity: 0.6 }}>
              {(() => {
                const locData = locationMap[e.location];
                const locName = t(locData?.displayName ?? e.location);
                const screenName = e.screen
                  ? getScreenDisplayName(e.screen as ScreenType, e.location)
                  : undefined;
                if (e.screen === 'expedition' && e.expeditionName) {
                  return `${screenName} - ${t(e.expeditionName)}`;
                }
                return screenName ? `${locName} - ${screenName}` : locName;
              })()}
            </Typography>
          )}
          <Typography sx={{ opacity: 0.5 }}>{renderMillis(e.playtime)}</Typography>
        </Box>

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            mt: 1,
            gap: 0.75,
          }}
        >
          {/* Backup Restore Button. Always rendered so the player has a path to
              load from a backup when one exists; existence is checked lazily
              when this menu is opened (see issue #11632). */}
          <GameIconButton
            disabled={newer}
            sx={{
              width: 36,
              height: 36,
              '& .MuiSvgIcon-root': { fontSize: '110%' },
            }}
            tooltip={t('Load from backup')}
            onClick={(event) => {
              if (backupMenuOpen) {
                setBackupMenuOpen(false);
                setBackupMenuAnchor(null);
              } else {
                setBackupMenuOpen(true);
                setBackupMenuAnchor(event.currentTarget);
              }
              playSfx('Select');
            }}
          >
            <History />
          </GameIconButton>

          {/* Export Button. Like the restore button, only useful when a
              backup folder exists; we surface it lazily rather than probe
              the filesystem on mount. */}
          <GameIconButton
            disabled={newer || (hasBackups !== null && !hasBackups)}
            sx={{
              width: 36,
              height: 36,
              '& .MuiSvgIcon-root': { fontSize: '110%' },
            }}
            tooltip={t('Export save')}
            onClick={() => {
              window.myFS?.exportSave(getSaveBackupFolderName(e));
              playSfx('Select');
            }}
          >
            <FileDownload />
          </GameIconButton>

          {/* Delete Button */}
          <GameIconButton
            sx={{
              width: 36,
              height: 36,
              '& .MuiSvgIcon-root': { fontSize: '110%' },
            }}
            tooltip={t('Delete')}
            onClick={() => {
              setPromptDelete(e);
              playSfx('Cancel');
            }}
          >
            <DeleteOutlined sx={{ color: '#ff9c9c' }} />
          </GameIconButton>

          {/* Backup Dropdown. Mounted only while open so we don't pay for
            Popper/ClickAwayListener on every save card on the screen. */}
          {backupMenuOpen && (
            <Popper
              open={backupMenuOpen}
              anchorEl={backupMenuAnchor}
              placement="bottom-start"
              style={{ zIndex: 10000 }}
            >
              <ClickAwayListener
                onClickAway={() => {
                  setBackupMenuOpen(false);
                  setBackupMenuAnchor(null);
                }}
              >
                <Box
                  sx={{
                    background: 'rgba(20, 20, 20, 0.98)',
                    border: '3px solid gold',
                    borderRadius: '8px',
                    minWidth: '350px',
                    maxHeight: '400px',
                    overflowY: 'auto',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.8)',
                    mt: 1,
                  }}
                >
                  {!backupList ? (
                    <Box
                      sx={{
                        p: 2,
                        textAlign: 'center',
                      }}
                    >
                      <CircularProgress size={24} sx={{ color: 'gold' }} />
                    </Box>
                  ) : backupList.length === 0 ? (
                    <Box
                      sx={{
                        p: 2,
                        textAlign: 'center',
                      }}
                    >
                      <Typography
                        sx={{
                          color: 'rgba(255,255,255,0.7)',
                        }}
                      >
                        {t('No backups available')}
                      </Typography>
                    </Box>
                  ) : (
                    backupList.map((backup, index) => {
                      const playtime = backup.data.newGame.playtime ?? 0;
                      const hours = Math.floor(playtime / 1000 / 3600);
                      const minutes = Math.floor((playtime / 1000 / 60) % 60);
                      const timeStr =
                        hours > 0
                          ? t('{hours}h {minutes}m', { hours, minutes })
                          : t('{minutes}m', { minutes });

                      return (
                        <Box
                          role="button"
                          tabIndex={0}
                          key={index}
                          onClick={async () => {
                            setBackupMenuOpen(false);
                            setBackupMenuAnchor(null);

                            // Read the full backup file (backup.data may be a minimal stub from metadata)
                            const backupFolderName = getSaveBackupFolderName(e);
                            const fullBackupData = await window.myFS?.readSaveBackup(
                              backupFolderName,
                              backup.name,
                            );
                            if (!fullBackupData) {
                              console.error('Failed to read backup file');
                              return;
                            }

                            let state: RootState = JSON.parse(fullBackupData);
                            const migratedState = await migrateVersion(
                              state,
                              appVersionContext.version,
                            );
                            if (migratedState) {
                              state = migratedState;
                            }

                            if (window.myFS?.writeSave) {
                              await window.myFS.writeSave(e.dbName, JSON.stringify(state));
                            }

                            playSfx('Confirm');

                            // Optionally, load the save immediately
                            loadSave(e);
                          }}
                          sx={{
                            p: 2,
                            cursor: 'pointer',
                            '&:hover': {
                              background: 'rgba(212, 175, 55, 0.2)',
                            },
                          }}
                          style={{
                            borderBottom:
                              index < backupList.length - 1
                                ? '1px solid rgba(212, 175, 55, 0.3)'
                                : 'none',
                          }}
                        >
                          <Typography
                            sx={{
                              color: 'white',
                              fontSize: '110%',
                              fontWeight: 600,
                              mb: 0.5,
                            }}
                          >
                            {backup.name.replace('.json', '')}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: '90%',
                              color: 'rgba(255, 255, 255, 0.7)',
                            }}
                          >
                            {t('Playtime: {time}', { time: timeStr })}
                          </Typography>
                        </Box>
                      );
                    })
                  )}
                </Box>
              </ClickAwayListener>
            </Popper>
          )}
        </Box>
      </Box>
      {newer && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            zIndex: 99,
          }}
        >
          <Typography
            sx={{
              color: 'white',
              fontSize: '200%',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              transform: 'translate3d(-50%, -50%, 0) rotate3d(0,0,1,-0.1turn)',
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {t('Version {version}', { version: e.version })}
          </Typography>
        </Box>
      )}
      {promptLoadSave && (
        <GameDialog
          id="main-menu-load-save"
          showBackdrop
          width="sm"
          height="50vh"
          removePad
          onClose={() => setPromptLoadSave(undefined)}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              p: 2,
            }}
          >
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '150%',
                fontWeight: 600,
              }}
            >
              {t('Warning!')}
            </Typography>
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '120%',
              }}
            >
              {t(
                'This save was created with mods that are not currently present. Loading may cause bugs. Are you sure you wish to continue?',
              )}
            </Typography>
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '120%',
                fontWeight: 600,
                mt: 2,
              }}
            >
              {t('Missing Mods:')}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
                flexBasis: 0,
                display: 'flex',
                flexDirection: 'column',
                overflowY: 'auto',
              }}
            >
              {promptLoadSave.mods.map((m) => (
                <Typography
                  sx={{
                    textAlign: 'center',
                  }}
                >
                  {m.name || m.id}
                </Typography>
              ))}
            </Box>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mt: 3,
              }}
            >
              <GameButton
                sx={{ color: '#ff9c9c' }}
                onClick={() => {
                  setPromptLoadSave(undefined);
                  loadSave(promptLoadSave);
                }}
              >
                {t('Load Anyway')}
              </GameButton>
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
              <GameButton
                onClick={() => {
                  setPromptLoadSave(undefined);
                }}
              >
                {t('Cancel')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
    </Box>
  );
};
