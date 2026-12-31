import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { PanTool, HighlightAlt, Delete } from '@mui/icons-material';
import { OldPaper } from '../../components/mui/ThemeProvider';
import { getIconStroke } from '../../util/getIconStroke';
import { t } from '../../util/translation';

interface SelectionHintsPanelProps {
  visible: boolean;
  selectedCount: number;
}

export const SelectionHintsPanel: React.FC<SelectionHintsPanelProps> = ({
  visible,
  selectedCount,
}) => {
  const theme = useTheme();
  if (!visible) return null;

  return (
    <Box
      sx={{
        position: 'absolute',
        bottom: 20,
        right: 140,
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
        <Typography
          sx={{
            color: 'rgba(100, 220, 255, 1)',
            fontWeight: 600,
            textShadow: '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
          }}
        >
          {t('{n} [[{n} | 1 : shard | shards]] selected', {
            n: selectedCount,
          })}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <HighlightAlt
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
            {t('Click a selected shard to lift them all together')}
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
            {t('Drag on empty space to re-select')}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <Delete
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
            {t('Ctrl+Right-Click a shard to remove it')}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};
