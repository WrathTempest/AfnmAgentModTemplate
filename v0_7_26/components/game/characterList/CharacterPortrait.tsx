import { cssVariableStyle } from '../../../util/inlineStyles';
import React from 'react';
import { Box } from '@mui/material';
import { Character } from '../../../types/character';
import { createGoldenCrosshatchPreset } from '../../../util/crosshatchPatterns';
import { getCharacterVisuals } from '../../../util/getCharacterVisuals';
import { useGameFlags } from '../../hooks/useGameFlags';

interface CharacterPortraitProps {
  selected: Character;
}

export const CharacterPortrait: React.FC<CharacterPortraitProps> = ({ selected }) => {
  const { flags } = useGameFlags();

  return (
    <Box
      sx={{
        position: "relative",
        width: "600px",
        height: "500px",
        overflow: "hidden",
        pointerEvents: 'none'
      }}>
      <Box
        style={cssVariableStyle({
          '--afnm-characterportrait-1-0': createGoldenCrosshatchPreset('largeCircle'),
        })}
        sx={{
          position: "absolute",
          width: "520px",
          height: "520px",
          left: 40,
          top: 100,

          background: `
            radial-gradient(
              circle,
              rgba(10, 6, 4, 0.98) 0%,
              rgba(15, 10, 6, 0.95) 20%,
              rgba(20, 13, 8, 0.93) 40%,
              rgba(25, 16, 10, 0.9) 60%,
              rgba(30, 19, 12, 0.85) 80%,
              rgba(35, 22, 14, 0.8) 100%
            )
          `,

          border: '8px solid #d4af37',
          borderRadius: '50%',

          boxShadow: `
            inset 0 8px 16px rgba(0, 0, 0, 0.5),
            inset 0 -8px 16px rgba(0, 0, 0, 0.7),
            inset 8px 0 16px rgba(0, 0, 0, 0.3),
            inset -8px 0 16px rgba(0, 0, 0, 0.3),
            0 4px 12px rgba(0, 0, 0, 0.4),
            0 0 20px rgba(212, 175, 55, 0.3)
          `,

          '&::before': {
            content: '""',
            position: 'absolute',
            top: '0',
            left: '0',
            right: '0',
            bottom: '0',
            background: 'var(--afnm-characterportrait-1-0)',
            mask: `
              radial-gradient(
                circle at center,
                transparent 0%,
                transparent 35%,
                rgba(0,0,0,0.1) 45%,
                rgba(0,0,0,0.3) 60%,
                rgba(0,0,0,0.7) 75%,
                black 85%,
                transparent 95%,
                transparent 100%
              )
            `,
            WebkitMask: `
              radial-gradient(
                circle at center,
                transparent 0%,
                transparent 35%,
                rgba(0,0,0,0.1) 45%,
                rgba(0,0,0,0.3) 60%,
                rgba(0,0,0,0.7) 75%,
                black 85%,
                transparent 95%,
                transparent 100%
              )
            `,
            borderRadius: '50%',
            pointerEvents: 'none',
          },

          '&::after': {
            content: '""',
            position: 'absolute',
            top: '6px',
            left: '6px',
            right: '6px',
            bottom: '6px',
            border: '2px solid rgba(212, 175, 55, 0.4)',
            borderRadius: '50%',
            pointerEvents: 'none',
          }
        }} />
      <Box
        style={{
          transform: `scale3d(-${selected.imageScale ?? 1},${selected.imageScale ?? 1},1)`,
        }}
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "600px",
          height: "600px",
          transformOrigin: 'bottom center'
        }}>
        <Box
          component="img"
          src={getCharacterVisuals(selected, flags).image}
          sx={{
            width: "100%",
            height: "100%",
            animation: 'breathing 5s infinite normal',
            transformOrigin: 'bottom center',

            '@keyframes breathing': {
              '0%': {
                transform: 'scale3d(1,1,1)',
              },
              '25%, 30%': {
                transform: 'scale3d(1.01, 1.01, 1)',
              },
              '60%': {
                transform: 'scale3d(1,1,1)',
              },
              '100%': {
                transform: 'scale3d(1,1,1)',
              },
            }
          }} />
      </Box>
    </Box>
  );
};
