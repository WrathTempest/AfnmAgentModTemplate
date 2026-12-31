import React from 'react';
import { Box, Typography } from '@mui/material';

export interface FormationBrushStrokeProps {
  // Primitive endpoint coords (not {x,y} objects) so this memoized component's
  // props stay reference-stable across the parent's pan / hover / drag
  // re-renders, instead of breaking memo with a fresh object literal each time.
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  power: number;
  isConnected: boolean;
  cellStride: number;
}

// Matches the pillar grid beam power label exactly: white fancyFont text at
// 150% with a teal four-direction stroke, positioned 0.7 cell-strides from
// the source, and only shown on beams longer than one cell. No background
// disc, no glow, no endpoint sparks. The WebGL qi canvas handles the visual
// beam itself.
export const FormationBrushStroke: React.FC<FormationBrushStrokeProps> = React.memo(
  ({ x1, y1, x2, y2, power, isConnected: _isConnected, cellStride }) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.sqrt(dx * dx + dy * dy);
    if (length < 1) return null;

    const showLabel = length / cellStride > 1;
    if (!showLabel) return null;

    const labelX = x1 + Math.sign(dx) * cellStride * 0.7;
    const labelY = y1 + Math.sign(dy) * cellStride * 0.7;

    return (
      <Box
        sx={{
          position: 'absolute',
          transform: 'translate(-50%,-50%)',
          pointerEvents: 'none',
          zIndex: 50,
        }}
        style={{
          left: labelX,
          top: labelY,
        }}
      >
        <Typography
          sx={{
            color: 'white',
            fontSize: '150%',
            fontFamily: 'fancyFont',
            alignSelf: 'center',

            textShadow:
              '-1px 1px 0 #7a5310, 1px 1px 0 #7a5310, 1px -1px 0 #7a5310, -1px -1px 0 #7a5310',
          }}
        >
          {power}
        </Typography>
      </Box>
    );
  },
);
