import type { Theme } from '@mui/material/styles';
import type { SystemStyleObject } from '@mui/system';

export const questHighlightSx: SystemStyleObject<Theme> = {
  position: 'relative',
  '&::after': {
    content: '""',
    position: 'absolute',
    inset: '2px',
    border: '3px solid #ffe16b',
    borderRadius: '8px',
    boxShadow: '0 0 10px 3px rgba(255, 215, 0, 0.9)',
    pointerEvents: 'none',
    animation: 'questTargetPulse 1.5s ease-in-out infinite',
  },
  '@keyframes questTargetPulse': {
    '0%, 100%': { opacity: 0.65, transform: 'scale(0.96)' },
    '50%': { opacity: 1, transform: 'scale(1.03)' },
  },
  '@media (prefers-reduced-motion: reduce)': {
    '&::after': { animation: 'none', opacity: 1 },
  },
};

export const questButtonPulseSx: SystemStyleObject<Theme> = {
  outline: '2px solid rgba(255, 215, 0, 0.8)',
  outlineOffset: '3px',
  animation: 'questButtonPulse 1.5s ease-in-out infinite',
  '@keyframes questButtonPulse': {
    '0%, 100%': {
      boxShadow: '0 0 0 2px rgba(255, 215, 0, 0.8), 0 0 12px 4px rgba(255, 215, 0, 0.65)',
      borderColor: '#ffe16b',
      outlineColor: 'rgba(255, 215, 0, 0.75)',
      outlineWidth: '2px',
      outlineOffset: '3px',
    },
    '50%': {
      boxShadow: '0 0 0 3px rgba(255, 240, 120, 1), 0 0 22px 9px rgba(255, 190, 0, 0.95)',
      borderColor: '#fff0a6',
      outlineColor: '#fff0a6',
      outlineWidth: '5px',
      outlineOffset: '6px',
    },
  },
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
    boxShadow: '0 0 0 3px rgba(255, 215, 0, 0.9), 0 0 16px 6px rgba(255, 190, 0, 0.8)',
    borderColor: '#ffe16b',
    outline: '3px solid #ffe16b',
    outlineOffset: '4px',
  },
};
