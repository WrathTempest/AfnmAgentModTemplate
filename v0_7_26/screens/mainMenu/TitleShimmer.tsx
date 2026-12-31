import { Box, keyframes } from '@mui/material';
import React from 'react';

// Emotion gives these rules unique names, including across hot reloads.
const sheenSweep = keyframes({
  '0%': { transform: 'translateX(-100%)' },
  '80%, 100%': { transform: 'translateX(100%)' },
});

export const TitleShimmer: React.FC<{ image: string }> = ({ image }) => {
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        overflow: 'visible',
        pointerEvents: 'none',
        '@media (prefers-reduced-motion: reduce)': { display: 'none' },
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          maskSize: 'contain',
          maskPosition: 'left center',
          maskRepeat: 'no-repeat',
          overflow: 'hidden',
        }}
        style={{
          maskImage: `url("${image}")`,
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(110deg, transparent 20%, #59320926 32%, #fff2d247 43%, #fffdf2cc 50%, #fff2d247 57%, transparent 80%)',
            animation: `${sheenSweep} 10s linear infinite`,
            animationDelay: '-2.5s',
          }}
        />
      </Box>
    </Box>
  );
};
