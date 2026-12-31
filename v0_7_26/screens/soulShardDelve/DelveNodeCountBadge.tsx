import { Box, Typography } from '@mui/material';
import React from 'react';
import { t } from '../../util/translation';

interface Props {
  count: number;
}

/** A small "xN" badge overlaid on the top-right of a merged delve node, showing how many
 *  vestiges of the same type were combined into it. Renders nothing for a single vestige.
 *  The parent must be `position: relative`. */
export const DelveNodeCountBadge: React.FC<Props> = ({ count }) => {
  if (count <= 1) return null;
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: 'absolute',
        top: 0,
        right: 0,
        transform: 'translate(35%, -35%)',
        minWidth: '18px',
        height: '18px',
        px: '3px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '9px',
        background: 'rgba(20,15,30,0.95)',
        border: '1px solid rgba(232,212,160,0.8)',
        boxShadow: '0 0 4px rgba(0,0,0,0.6)',
        pointerEvents: 'none',
      }}
    >
      <Typography
        sx={{
          fontFamily: 'fancyFont',
          fontSize: '80%',
          lineHeight: 1,
          color: 'rgba(232,212,160,0.95)',
          whiteSpace: 'nowrap',
        }}
      >
        {t('x{count}', { count })}
      </Typography>
    </Box>
  );
};
