import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Box, Typography, Switch, Tooltip, useTheme, type BoxProps } from '@mui/material';
import { useControllerActions } from '../components/controller/useControllerActions';
import { DragHandleOutlined, ExtensionOutlined, CloudOutlined } from '@mui/icons-material';
import { GameDialog } from '../components/game/GameDialog';
import { GameButton } from '../components/mui/GameButton';
import { ModConfigEntry } from './modConfig';
import { t } from '../util/translation';
import { isDemoMode } from '../util/demoMode';

interface ModManagerProps {
  modEntries: ModConfigEntry[];
  onConfirm: (entries: ModConfigEntry[]) => void;
  workshopIds?: Set<string>;
}

function ModRow({
  entryKey,
  index,
  count,
  onMove,
  ...props
}: BoxProps & {
  entryKey: string;
  index: number;
  count: number;
  onMove: (from: number, to: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useControllerActions(ref, {
    leftTrigger:
      !isDemoMode && index > 0
        ? {
            label: t('Move earlier'),
            run: () => onMove(index, index - 1),
          }
        : undefined,
    rightTrigger:
      !isDemoMode && index < count - 1
        ? {
            label: t('Move later'),
            run: () => onMove(index, index + 1),
          }
        : undefined,
  });
  return <Box {...props} ref={ref} data-controller-key={entryKey} />;
}

export const ModManager: React.FC<ModManagerProps> = ({
  modEntries,
  onConfirm,
  workshopIds = new Set(),
}) => {
  const theme = useTheme();
  const [entries, setEntries] = useState<ModConfigEntry[]>([...modEntries]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleToggle = (index: number) => {
    const newEntries = [...entries];
    newEntries[index] = {
      ...newEntries[index],
      enabled: !newEntries[index].enabled,
    };
    setEntries(newEntries);
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const moveEntry = (from: number, to: number) => {
    if (from < 0 || to < 0 || from >= entries.length || to >= entries.length) return;
    const reordered = [...entries];
    const [entry] = reordered.splice(from, 1);
    reordered.splice(to, 0, entry);
    setEntries(reordered.map((entry, order) => ({ ...entry, order })));
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    moveEntry(draggedIndex, index);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleConfirm = useCallback(() => {
    onConfirm(entries);
  }, [entries, onConfirm]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        handleConfirm();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleConfirm]);

  const getModName = (entry: ModConfigEntry): string => {
    if (entry.displayName) return entry.displayName;
    // Handle both forward slashes and backslashes for cross-platform support
    const fileName = entry.path.split(/[/\\]/).pop()?.replace('.zip', '') || t('Unknown Mod');
    return fileName;
  };

  const isWorkshopMod = (path: string): boolean => {
    return workshopIds.has(path);
  };

  return (
    <GameDialog id="mod-manager" width="md" removePad height="70vh" onClose={handleConfirm}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          p: 3,
        }}
      >
        <Typography
          sx={{
            fontSize: '200%',
            textAlign: 'center',
            mb: 1,
            fontWeight: 600,
          }}
        >
          {isDemoMode ? t('Mod Manager (Locked)') : t('Mod Manager')}
        </Typography>
        {isDemoMode ? (
          <Typography
            sx={{
              color: 'gold',
              textAlign: 'center',
              mb: 3,
              fontWeight: 600,
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {t(
              'Mods are only available in the full version of the game. Your installed mods are listed below, but none will be loaded in the demo.',
            )}
          </Typography>
        ) : (
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              textAlign: 'center',
              mb: 3,
            }}
          >
            {t('Enable, disable, and reorder mods. Drag to reorder, toggle to enable/disable.')}
          </Typography>
        )}

        <Box
          style={{
            pointerEvents: isDemoMode ? 'none' : undefined,
            opacity: isDemoMode ? 0.5 : undefined,
          }}
          sx={[
            {
              flexGrow: 1,
              overflow: 'auto',
            },
            (theme) => ({
              background: theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.02)',
              borderRadius: '8px',
              p: 2,
            }),
          ]}
        >
          {entries.length === 0 ? (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              <ExtensionOutlined sx={{ fontSize: 64, color: 'text.secondary', opacity: 0.3 }} />
              <Typography
                sx={{
                  color: 'text.secondary',
                }}
              >
                {t('No mods found')}
              </Typography>
            </Box>
          ) : (
            entries.map((entry, index) => (
              <ModRow
                key={entry.path}
                entryKey={entry.path}
                index={index}
                count={entries.length}
                onMove={moveEntry}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                sx={(theme) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  mb: 1.5,
                  p: 1.5,
                  background: theme.palette.mode === 'dark' ? 'rgba(212, 175, 55, 0.15)' : 'white',
                  borderRadius: '8px',
                  cursor: 'grab',
                  transition: 'all 0.2s',
                  '&:hover': {
                    boxShadow: 1,
                  },
                  '&:active': {
                    cursor: 'grabbing',
                  },
                })}
                style={{
                  opacity: entry.enabled ? 1 : 0.5,
                  border: draggedIndex === index ? '2px solid' : '1px solid',
                  borderColor:
                    draggedIndex === index ? theme.palette.primary.main : theme.palette.divider,
                }}
              >
                <Tooltip title={t('Drag to reorder')}>
                  <DragHandleOutlined sx={{ color: 'text.secondary', cursor: 'grab' }} />
                </Tooltip>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  style={{
                    color: entry.enabled ? theme.palette.primary.main : theme.palette.text.disabled,
                  }}
                >
                  {isWorkshopMod(entry.path) ? (
                    <Tooltip title={t('Steam Workshop Mod')}>
                      <CloudOutlined />
                    </Tooltip>
                  ) : (
                    <ExtensionOutlined />
                  )}
                </Box>

                <Box
                  sx={{
                    flexGrow: 1,
                  }}
                >
                  <Typography
                    style={{
                      color: entry.enabled
                        ? theme.palette.text.primary
                        : theme.palette.text.disabled,
                    }}
                    sx={{
                      fontWeight: 500,
                    }}
                  >
                    {getModName(entry)}
                    {entry.version && (
                      <Typography component="span" variant="caption" sx={{ ml: 1, opacity: 0.5 }}>
                        v{entry.version}
                      </Typography>
                    )}
                  </Typography>
                  {entry.author && (
                    <Typography
                      variant="caption"
                      component="span"
                      sx={{
                        color: 'text.secondary',
                      }}
                    >
                      {entry.author}
                      {isWorkshopMod(entry.path) && ' • '}
                    </Typography>
                  )}
                  {isWorkshopMod(entry.path) && (
                    <Typography
                      variant="caption"
                      component="span"
                      sx={{
                        color: 'text.secondary',
                      }}
                    >
                      {t('Steam Workshop')}
                    </Typography>
                  )}
                </Box>

                <Tooltip
                  title={
                    isDemoMode
                      ? t('Available in the full version of the game')
                      : entry.enabled
                        ? t('Disable mod')
                        : t('Enable mod')
                  }
                >
                  <span>
                    <Switch
                      color="secondary"
                      checked={isDemoMode ? false : entry.enabled}
                      disabled={isDemoMode}
                      onChange={() => handleToggle(index)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </span>
                </Tooltip>
              </ModRow>
            ))
          )}
        </Box>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            gap: 2,
            mt: 3,
          }}
        >
          <GameButton
            onClick={handleConfirm}
            sx={{
              minWidth: 200,
              fontWeight: 600,
            }}
          >
            {t('Continue')}
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};
