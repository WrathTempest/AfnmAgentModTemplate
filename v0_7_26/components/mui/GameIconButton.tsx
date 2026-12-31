import { controllerTooltipText } from '../controller/controllerDom';
import { IconButton, styled } from '@mui/material';
import { usePlaySfx } from '../audio/usePlaySfx';
import React, { useContext, useRef, useImperativeHandle } from 'react';
import { useGameButtonAction } from '../../mcp/useGameButtonAction';
import { GameDialogDepthContext } from '../game/GameDialogDepthContext';
import { createCrosshatchPseudoElement, CROSSHATCH_PRESETS } from '../../util/crosshatchPatterns';
import { GameIconButtonFC } from '../../types/components';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { TooltipLine } from '../tooltip/TooltipLine';
import { ButtonShineGlow } from './ButtonShineGlow';

const GameIconButtonStyle = styled(IconButton, {
  shouldForwardProp: (prop) => prop !== 'fancyBorder' && prop !== 'hoverSelector',
})<{ fancyBorder?: boolean; hoverSelector?: string }>(({ fancyBorder, hoverSelector = '&:hover' }) => ({
  position: 'relative',
  overflow: fancyBorder ? 'visible' : 'hidden',
  width: 42,
  height: 42,
  padding: 8,
  color: '#e8d4a0',
  background: `
    radial-gradient(
      ellipse at center,
      rgba(0, 0, 0, 0.98) 0%,
      rgba(5, 5, 5, 0.95) 30%,
      rgba(10, 10, 10, 0.93) 50%,
      rgba(15, 15, 15, 0.91) 70%,
      rgba(20, 20, 20, 0.9) 100%
    ),
    linear-gradient(180deg,
      rgba(10, 10, 10, 0.95) 0%,
      rgba(5, 5, 5, 0.97) 100%
    )
  `,
  border: '2px solid #9d8047',
  borderRadius: '50%',
  boxShadow: `
    inset 0 0 0 1px #3b260e,
    0 0 0 1px #38230f,
    0 1px 0 1px #edcd7b26,
    0 2px 4px #0006
  `,
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  '& .MuiSvgIcon-root': {
    fontSize: '1.3rem',
  },
  '&::before': createCrosshatchPseudoElement({
    ...CROSSHATCH_PRESETS.iconButton,
    mask: 'circle',
    borderRadius: '50%',
    inset: '0',
  }),
  '&::after': {
    content: '""',
    position: 'absolute',
    top: '3px',
    left: '3px',
    right: '3px',
    bottom: '3px',
    border: '1px solid #9d804766',
    borderRadius: '50%',
    pointerEvents: 'none',
  },
  [hoverSelector]: {
    background: `
      radial-gradient(
        ellipse at center,
        rgba(25, 25, 25, 0.98) 0%,
        rgba(35, 35, 35, 0.95) 30%,
        rgba(45, 45, 45, 0.93) 50%,
        rgba(50, 50, 50, 0.91) 70%,
        rgba(55, 55, 55, 0.9) 100%
      ),
      linear-gradient(180deg,
        rgba(40, 40, 40, 0.95) 0%,
        rgba(30, 30, 30, 0.97) 100%
      )
    `,
    borderColor: '#c7a75f',
    boxShadow: `
      inset 0 2px 4px rgba(0, 0, 0, 0.2),
      inset 0 -2px 4px rgba(0, 0, 0, 0.4),
      inset 2px 0 4px rgba(0, 0, 0, 0.15),
      inset -2px 0 4px rgba(0, 0, 0, 0.15),
      0 3px 6px rgba(0, 0, 0, 0.35),
      0 0 8px rgba(212, 175, 55, 0.12)
    `,
    '&::after': { borderColor: '#c7a75f66' },
    color: 'goldenrod',
    '& .MuiSvgIcon-root': {
      filter: `
        drop-shadow(-1px -1px 1px rgba(0,0,0,0.8))
        drop-shadow(1px -1px 1px rgba(0,0,0,0.8))
        drop-shadow(-1px 1px 1px rgba(0,0,0,0.8))
        drop-shadow(1px 1px 1px rgba(0,0,0,0.8))
        drop-shadow(0 0 6px rgba(212, 175, 55, 0.6))
        drop-shadow(0 0 12px rgba(255, 215, 0, 0.3))
      `,
    },
  },
  '&:active': {
    boxShadow: `
      inset 0 1px 0 rgba(255, 215, 0, 0.2),
      inset 0 -1px 0 rgba(0, 0, 0, 0.6),
      0 1px 2px rgba(0, 0, 0, 0.4),
      0 0 8px rgba(212, 175, 55, 0.2)
    `,
  },
  // Suppress the browser default focus outline. The game has its own
  // visual indicators (hover/active states) and keyboard shortcuts are
  // handled through the custom keybinding system, so the browser focus
  // ring is unnecessary and visually clashes with the UI (it can be seen
  // holding the mouse down on a button, e.g. when pressing B to cancel).
  '&:focus': {
    outline: 'none',
  },
  '&:focus-visible': {
    outline: 'none',
  },
  '&:disabled': {
    color: 'rgba(105, 105, 105, 0.8)',
    background: `
      linear-gradient(145deg, 
        rgba(15, 15, 15, 1) 0%,
        rgba(25, 25, 25, 1) 30%,
        rgba(20, 20, 20, 1) 70%,
        rgba(10, 10, 10, 1) 100%
      )
    `,
    borderColor: '#666',
    boxShadow: `
      inset 0 1px 0 rgba(128, 128, 128, 0.1),
      inset 0 -1px 0 rgba(0, 0, 0, 0.3),
      0 1px 2px rgba(0, 0, 0, 0.2)
    `,
    '&::before': {
      display: 'none',
    },
    '&::after': { borderColor: '#6666' },
  },
}));

const GameIconButtonComponent: GameIconButtonFC = (
  { hoverSfx = 'Hover', clickSfx, onClick, mcpAction, tooltip, fancyBorder, children, ...buttonProps },
  ref,
) => {
  const playSfx = usePlaySfx();
  const dialog = useContext(GameDialogDepthContext);
  const buttonRef = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => buttonRef.current!);
  const action = mcpAction ?? (onClick && onClick.length === 0
    ? () => Reflect.apply(onClick, undefined, [])
    : undefined);
  useGameButtonAction(
    buttonRef,
    dialog?.priority ?? dialog?.depth ?? 0,
    buttonProps.disabled,
    action
      ? () => {
          action();
          if (clickSfx) playSfx(clickSfx);
        }
      : undefined,
    controllerTooltipText(tooltip).trim() || undefined,
  );

  const Component = (
    <GameIconButtonStyle
      fancyBorder={fancyBorder}
      ref={buttonRef}
      {...buttonProps}
      onMouseEnter={(e) => {
        buttonProps.onMouseEnter?.(e);
        if (hoverSfx) {
          playSfx(hoverSfx);
        }
      }}
      onClick={(e) => {
        if (onClick) {
          onClick(e);
        }
        if (clickSfx) {
          playSfx(clickSfx);
        }
      }}
    >
      {fancyBorder && !buttonProps.disabled && <ButtonShineGlow shape="circle" />}
      {children}
    </GameIconButtonStyle>
  );

  if (!tooltip) {
    return Component;
  }

  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <TooltipLine>{tooltip}</TooltipLine>
        </GameTooltipBox>
      )}
    >
      {Component}
    </GameTooltip>
  );
};

export const GameIconButton = React.forwardRef(GameIconButtonComponent);
