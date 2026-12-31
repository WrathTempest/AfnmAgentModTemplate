import { Typography, styled } from '@mui/material';

export const FloatingMessage = styled(Typography)(() => ({
  fontWeight: 600,
  fontSize: '150%',
  position: 'fixed',
  pointerEvents: 'none',
  transition: '250ms top',
  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
  zIndex: 9999999,
  animation: 'messageAnim var(--anim) normal',
  animationFillMode: 'forwards',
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
