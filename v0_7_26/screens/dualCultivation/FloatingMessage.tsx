import { Typography, styled } from '@mui/material';

export const FloatingMessage = styled(Typography)(() => ({
  animation: 'messageAnim var(--anim) normal',
  animationFillMode: 'forwards',
  pointerEvents: 'none',
  '@keyframes messageAnim': {
    '0%': {
      transform: 'translate3d(-50%, 0, 0)',
      opacity: 1,
    },
    '75%': {
      transform: 'translate3d(-50%, -7.5px, 0)',
      opacity: 1,
    },
    '100%': {
      transform: 'translate3d(-50%, -10px, 0)',
      opacity: 0,
    },
  },
}));
