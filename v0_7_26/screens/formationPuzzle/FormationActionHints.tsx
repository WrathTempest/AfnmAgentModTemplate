import { cssVariableStyle } from '../../util/inlineStyles';
import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import {
  Flip,
  KeyboardControlKey,
  Mouse,
  PanTool,
  RotateRight,
  SyncAlt,
  TouchApp,
  Undo,
} from '@mui/icons-material';
import { OldPaper } from '../../components/mui/ThemeProvider';
import { getIconStroke } from '../../util/getIconStroke';
import { t } from '../../util/translation';
import { FORMATION_GOLD, FORMATION_GOLD_BRIGHT } from './FormationParchment';

interface FormationActionHintsProps {
  visible: boolean;
  /** Whether auto-rotation of the lifted inscription is currently enabled. */
  autoRotateEnabled: boolean;
  /** User-bound key for the toggleBeamGridAutoRotate action (already
   *  formatted for display, e.g. "Shift+R"). */
  toggleAutoRotateKey: string;
  mirrorKey: string;
  canMirrorCurrentNode: boolean;
}

export const FormationActionHints: React.FC<FormationActionHintsProps> = React.memo(
  ({ visible, autoRotateEnabled, toggleAutoRotateKey, mirrorKey, canMirrorCurrentNode }) => {
    const theme = useTheme();
    if (!visible) return null;

    return (
      <Box
        sx={{
          position: 'absolute',
          bottom: 72,
          left: 16,
          pointerEvents: 'none',
          zIndex: 100,
          width: 440,
          maxWidth: 'calc(100% - 32px)',
        }}
      >
        <OldPaper
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            opacity: 0.35,
          }}
        />
        <Box
          sx={{
            p: 1.5,
            pt: 2,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            position: 'relative',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <TouchApp
              sx={{ color: 'var(--afnm-formationactionhints-4-0)' }}
              style={cssVariableStyle({
                '--afnm-formationactionhints-4-0': FORMATION_GOLD_BRIGHT,
                stroke: getIconStroke(theme),
              })}
            />
            <Typography
              sx={{
                color: 'white',
                textShadow:
                  '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
              }}
            >
              {t('Left-click to place')}
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <KeyboardControlKey
              sx={{ color: 'var(--afnm-formationactionhints-7-0)' }}
              style={cssVariableStyle({
                '--afnm-formationactionhints-7-0': FORMATION_GOLD_BRIGHT,
                stroke: getIconStroke(theme),
              })}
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

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <RotateRight
              sx={{ color: 'var(--afnm-formationactionhints-10-0)' }}
              style={cssVariableStyle({
                '--afnm-formationactionhints-10-0': FORMATION_GOLD_BRIGHT,
                stroke: getIconStroke(theme),
              })}
            />
            <Typography
              sx={{
                color: 'white',
                textShadow:
                  '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
              }}
            >
              {t('Right-click or R to rotate')}
            </Typography>
          </Box>

          {canMirrorCurrentNode && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Flip
                sx={{ color: 'var(--afnm-formationactionhints-16-0)' }}
                style={cssVariableStyle({
                  '--afnm-formationactionhints-16-0': FORMATION_GOLD_BRIGHT,
                  stroke: getIconStroke(theme),
                })}
              />
              <Typography
                sx={{
                  color: 'white',
                  textShadow:
                    '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
                }}
              >
                {t('Mirror held node ({key})', { key: mirrorKey }, 'formationPuzzleMirrorKeyHint')}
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
            <SyncAlt
              style={{
                color: autoRotateEnabled ? FORMATION_GOLD_BRIGHT : 'orange',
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

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Undo
              sx={{ color: 'var(--afnm-formationactionhints-16-0)' }}
              style={cssVariableStyle({
                '--afnm-formationactionhints-16-0': FORMATION_GOLD,
                stroke: getIconStroke(theme),
              })}
            />
            <Typography
              sx={{
                color: 'white',
                textShadow:
                  '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
              }}
            >
              {t('Escape to return inscription to pool')}
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Mouse
              sx={{ color: 'var(--afnm-formationactionhints-20-0)' }}
              style={cssVariableStyle({
                '--afnm-formationactionhints-20-0': FORMATION_GOLD_BRIGHT,
                stroke: getIconStroke(theme),
              })}
            />
            <Typography
              sx={{
                color: 'white',
                textShadow:
                  '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
              }}
            >
              {t('Middle mouse, left drag, or Shift+click to pan')}
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <PanTool
              sx={{ color: 'var(--afnm-formationactionhints-21-0)' }}
              style={cssVariableStyle({
                '--afnm-formationactionhints-21-0': FORMATION_GOLD_BRIGHT,
                stroke: getIconStroke(theme),
              })}
            />
            <Typography
              sx={{
                color: 'white',
                textShadow:
                  '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
              }}
            >
              {t('WASD or Arrow keys to pan')}
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  },
);
