import { Box, BoxProps, styled } from '@mui/material';
import React from 'react';
import { createCrosshatchPseudoElement, CROSSHATCH_PRESETS } from '../../util/crosshatchPatterns';

const GameBadgeStyle = styled(Box)({
  // Enhanced base styling
  border: '2px solid #d4af37',
  color: 'gold',
  userSelect: 'none',
  background: `
    radial-gradient(
      ellipse at center,
      rgba(10, 6, 4, 0.95) 0%,
      rgba(15, 10, 6, 0.93) 40%,
      rgba(20, 13, 8, 0.92) 60%,
      rgba(28, 18, 12, 0.9) 80%,
      rgba(35, 22, 14, 0.88) 100%
    ),
    linear-gradient(180deg,
      rgba(25, 16, 10, 0.9) 0%,
      rgba(20, 13, 8, 0.92) 100%
    )
  `,
  // Enhanced visual effects
  boxShadow: `
    inset 0 2px 4px rgba(0, 0, 0, 0.3),
    inset 0 -2px 4px rgba(0, 0, 0, 0.5),
    inset 2px 0 4px rgba(0, 0, 0, 0.2),
    inset -2px 0 4px rgba(0, 0, 0, 0.2),
    0 2px 4px rgba(0, 0, 0, 0.3),
    0 0 12px rgba(212, 175, 55, 0.25)
  `,
  textShadow: `
    -1px -1px 2px rgba(0,0,0,0.8),
    1px -1px 2px rgba(0,0,0,0.8),
    -1px 1px 2px rgba(0,0,0,0.8),
    1px 1px 2px rgba(0,0,0,0.8),
    0 0 4px rgba(212, 175, 55, 0.3)
  `,
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  overflow: 'hidden',
  '&::before': createCrosshatchPseudoElement({
    ...CROSSHATCH_PRESETS.button,
    mask: 'rectangle',
    borderRadius: 'inherit',
    inset: '0',
  }),
  '&::after': {
    content: '""',
    position: 'absolute',
    top: '2px',
    left: '2px',
    right: '2px',
    bottom: '2px',
    border: '1px solid rgba(212, 175, 55, 0.4)',
    borderRadius: 'inherit',
    pointerEvents: 'none',
  },
});

export interface GameBadgeProps extends BoxProps {}

const GameBadgeComponent: React.ForwardRefRenderFunction<HTMLDivElement, GameBadgeProps> = (
  props,
  ref,
) => {
  return <GameBadgeStyle ref={ref} {...props} />;
};

export const GameBadge = React.forwardRef(GameBadgeComponent);
