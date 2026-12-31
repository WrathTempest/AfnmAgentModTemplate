import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { RotateRight, TouchApp, Undo, KeyboardControlKey, SyncAlt } from '@mui/icons-material';
import { OldPaper } from '../../components/mui/ThemeProvider';
import { getIconStroke } from '../../util/getIconStroke';
import { t } from '../../util/translation';

interface ActionHintsPanelProps {
  visible: boolean;
  isPattern?: boolean;
  liftedCount?: number;
  /** Whether auto-rotation of the held shard is currently enabled. */
  autoRotateEnabled?: boolean;
  /** User-bound key for the toggleBeamGridAutoRotate action (already
   *  formatted for display, e.g. "Shift+R"). */
  toggleAutoRotateKey?: string;
}

export const ActionHintsPanel: React.FC<ActionHintsPanelProps> = ({
  visible,
  isPattern,
  liftedCount = 0,
  autoRotateEnabled,
  toggleAutoRotateKey,
}) => {
  const theme = useTheme();
  if (!visible) return null;

  return (
    <Box
      sx={{
        position: 'absolute',
        bottom: 20,
        left: 340,
        pointerEvents: 'none',
        zIndex: 100,
      }}
    >
      <OldPaper
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          opacity: 0.3,
        }}
      />
      <Box
        sx={{
          p: 2,
          pt: 3,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
          position: 'relative',
        }}
      >
        {!isPattern && liftedCount > 1 && (
          <Typography
            sx={{
              color: 'rgba(100, 220, 255, 1)',
              fontWeight: 600,
              textShadow: '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
            }}
          >
            {t('Holding {n} shards', { n: liftedCount })}
          </Typography>
        )}

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <TouchApp
            sx={{ color: 'cyan' }}
            style={{
              stroke: getIconStroke(theme),
            }}
          />
          <Typography
            sx={{
              color: 'white',
              textShadow: '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
            }}
          >
            {isPattern ? t('Left-click to place schema') : t('Left-click to place shard')}
          </Typography>
        </Box>

        {!isPattern && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <KeyboardControlKey
              sx={{ color: 'cyan' }}
              style={{
                stroke: getIconStroke(theme),
              }}
            />
            <Typography
              sx={{
                color: 'white',
                textShadow:
                  '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
              }}
            >
              {t('Hold Ctrl when placing to multi-place')}
            </Typography>
          </Box>
        )}

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <RotateRight
            sx={{ color: 'cyan' }}
            style={{
              stroke: getIconStroke(theme),
            }}
          />
          <Typography
            sx={{
              color: 'white',
              textShadow: '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
            }}
          >
            {isPattern
              ? t('Right-click to rotate schema')
              : liftedCount > 1
                ? t('Right-click or R to rotate block')
                : t('Right-click or R to rotate shard')}
          </Typography>
        </Box>

        {!isPattern && toggleAutoRotateKey && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <SyncAlt
              style={{
                color: autoRotateEnabled ? 'cyan' : 'orange',
                stroke: getIconStroke(theme),
              }}
            />
            <Typography
              sx={{
                color: 'white',
                textShadow:
                  '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
              }}
            >
              {autoRotateEnabled
                ? t('Auto-rotate ON ({key}) to toggle', {
                    key: toggleAutoRotateKey,
                  })
                : t('Auto-rotate OFF ({key}) to toggle', {
                    key: toggleAutoRotateKey,
                  })}
            </Typography>
          </Box>
        )}

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <Undo
            sx={{ color: 'cyan' }}
            style={{
              stroke: getIconStroke(theme),
            }}
          />
          <Typography
            sx={{
              color: 'white',
              textShadow: '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
            }}
          >
            {isPattern
              ? t('Escape to cancel schema placement')
              : t('Place outside grid to return to inventory')}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};
