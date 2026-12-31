import { inlineDimension } from '../../util/inlineStyles';
import React from 'react';
import { Box } from '@mui/material';

interface FormationStoneDiscProps {
  cx: number;
  cy: number;
  radius: number;
}

// The carved stone surface, clipped to a circle the size of the mandala's
// outer ring. Sits inside the panning container so it moves with the puzzle,
// leaving the mystical backdrop visible outside the disc.
export const FormationStoneDisc: React.FC<FormationStoneDiscProps> = React.memo(
  ({ cx, cy, radius }) => {
    const size = radius * 2;
    return (
      <Box
        style={{
          left: cx - radius,
          top: cy - radius,
          width: inlineDimension(size),
          height: inlineDimension(size),
        }}
        sx={{
          position: 'absolute',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <defs>
            <clipPath id="formation-stone-disc-clip">
              <circle cx={radius} cy={radius} r={radius} />
            </clipPath>
          </defs>
          <g clipPath="url(#formation-stone-disc-clip)">
            <rect width={size} height={size} fill="url(#formation-slab-vignette)" />
            <rect width={size} height={size} filter="url(#formation-stone-mottle)" />
            <rect width={size} height={size} filter="url(#formation-stone-grain)" />
            <rect width={size} height={size} fill="url(#formation-qi-bloom)" />
          </g>
        </svg>
      </Box>
    );
  },
);
