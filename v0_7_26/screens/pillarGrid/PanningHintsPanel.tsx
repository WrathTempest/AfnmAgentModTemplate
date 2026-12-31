import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { PanTool, Mouse } from '@mui/icons-material';
import { OldPaper } from '../../components/mui/ThemeProvider';
import { getIconStroke } from '../../util/getIconStroke';
import { t } from '../../util/translation';

interface PanningHintsPanelProps {
  visible: boolean;
}

export const PanningHintsPanel: React.FC<PanningHintsPanelProps> = ({ visible }) => {
  const theme = useTheme();
  if (!visible) return null;

  return (
    <Box
      sx={{
        position: "absolute",
        bottom: 20,
        left: 340,
        pointerEvents: 'none',
        zIndex: 100
      }}>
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
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
          position: "relative"
        }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1
          }}>
          <Mouse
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
            {t('Middle mouse button to pan')}
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1
          }}>
          <PanTool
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
            {t('WASD or Arrow keys to pan')}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};
