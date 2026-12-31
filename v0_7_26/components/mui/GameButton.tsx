import { Box, Button, styled } from '@mui/material';
import { usePlaySfx } from '../audio/usePlaySfx';
import React, { useContext, useRef, useImperativeHandle } from 'react';
import { useGameButtonAction } from '../../mcp/useGameButtonAction';
import { useKeybinding } from '../hooks/keybinding/useKeybinding';
import { GameDialogDepthContext } from '../game/GameDialogDepthContext';
import { GameButtonFC } from '../../types/components';
import { ButtonShineGlow } from './ButtonShineGlow';
import buttonFrame from '../../assets/ui/buttonFrame.svg';
import { buttonCornerBackground } from './buttonCornerBackground';
import { buttonSelectedStyles } from './buttonSelectedStyles';
import creationMaterial from '../../screens/newGame/creationMaterial.svg';
import { ResponsiveTypography } from './ResponsiveTypography';
import creationCorner from '../../screens/newGame/creationCorner.svg';

let globalCooldown = 0;

const GameButtonStyle = styled(Button, {
  shouldForwardProp: (prop) =>
    prop !== 'fancyBorder' && prop !== 'selected' && prop !== 'responsiveText',
})<{ fancyBorder?: boolean; selected?: boolean; responsiveText?: boolean }>(
  ({ fancyBorder, selected, responsiveText }) => ({
    fontWeight: 600,
    color: '#f4e4bc',
    ...(responsiveText && { width: '100%', minWidth: 0 }),
    position: 'relative',
    overflow: fancyBorder ? 'visible' : 'hidden',
    background: `
    url("${creationMaterial}"),
    radial-gradient(ellipse at top, #302116, #100b07 85%)
  `,
    border: '2px solid #9d8047',
    borderRadius: '4px',
    paddingInline: 'max(12px, 0.85em)',
    textShadow: `
    -1px -1px 2px rgba(0,0,0,0.8),
    1px -1px 2px rgba(0,0,0,0.8),
    -1px 1px 2px rgba(0,0,0,0.8),
    1px 1px 2px rgba(0,0,0,0.8),
    0 0 2px rgba(212, 175, 55, 0.1)
  `,
    boxShadow: `
    inset 0 0 0 1px #3b260e,
    0 0 0 1px #38230f,
    0 1px 0 1px #edcd7b26,
    0 2px 4px #0006
  `,
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: '5px',
      borderRadius: '3px',
      opacity: 0.42,
      background: `
        repeating-linear-gradient(45deg, transparent 0 4px, #c9a15b45 4px 5px),
        repeating-linear-gradient(-45deg, transparent 0 4px, #c9a15b35 4px 5px)
      `,
      // Fade the weave away from the label, including on compact buttons.
      mask: `
        linear-gradient(90deg, #000, transparent min(26px, 10%), transparent max(calc(100% - 26px), 90%), #000),
        linear-gradient(0deg, #000, transparent 35%, transparent 65%, #000)
      `,
      maskComposite: 'intersect',
      pointerEvents: 'none',
    },
    '&::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      // Paint inside the existing box without imposing a minimum button height.
      border: '0 solid transparent',
      // Percentages follow the button's height and width, including custom sx sizes.
      borderImage: `url("${buttonFrame}") 28 / min(14px, 24%) min(14px, 6%) stretch`,
      ...buttonCornerBackground,
      ...(selected && { backgroundImage: 'none' }),
      opacity: 0.55,
      pointerEvents: 'none',
    },
    ...(selected && buttonSelectedStyles),
    '&:hover': {
      background: `
      url("${creationMaterial}"),
      radial-gradient(ellipse at top, #46301d, #1c120a 85%)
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
      color: '#fff5d6',
      textShadow: `
      -1px -1px 2px rgba(0,0,0,0.8),
      1px -1px 2px rgba(0,0,0,0.8),
      -1px 1px 2px rgba(0,0,0,0.8),
      1px 1px 2px rgba(0,0,0,0.8),
      0 0 3px rgba(212, 175, 55, 0.15)
    `,
    },
    '&&[data-selected="true"]': {
      ...buttonSelectedStyles,
    },
    '&&[data-selected="true"]:hover': {
      background: '#47381e',
      borderColor: '#edcf6d',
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
    '&&:disabled': {
      '&::before, &::after': {
        filter: 'grayscale(1)',
        opacity: 0.4,
      },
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
      textShadow: `
      -1px -1px 1px rgba(0,0,0,0.5),
      1px -1px 1px rgba(0,0,0,0.5),
      -1px 1px 1px rgba(0,0,0,0.5),
      1px 1px 1px rgba(0,0,0,0.5)
    `,
    },
  }),
);

const GameButtonComponent: GameButtonFC = (
  { keybinding, keyPriority, fancyBorder, selected, keyContext, responsiveText, ...buttonProps },
  ref,
) => {
  const playSfx = usePlaySfx();

  const dialogContext = useContext(GameDialogDepthContext);
  const priority = dialogContext?.priority ?? dialogContext?.depth ?? keyPriority ?? -1;
  const buttonRef = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => buttonRef.current!);
  useGameButtonAction(
    buttonRef,
    dialogContext?.priority ?? dialogContext?.depth ?? keyPriority ?? 0,
    buttonProps.disabled,
    buttonProps.onClick && buttonProps.onClick.length === 0
      ? () => {
          if (Date.now() - globalCooldown < 300) throw new Error('Button is cooling down');
          globalCooldown = Date.now();
          Reflect.apply(buttonProps.onClick!, undefined, []);
        }
      : undefined,
  );

  useKeybinding(
    priority,
    keybinding && buttonProps.onClick && !buttonProps.disabled
      ? (Array.isArray(keybinding) ? keybinding : [keybinding]).reduce<Record<string, () => void>>(
          (acc, k) => {
            acc[k] = () => {
              if (Date.now() - globalCooldown < 300) {
                return;
              }
              globalCooldown = Date.now();

              buttonProps.onClick?.({} as React.MouseEvent<HTMLButtonElement>);
            };
            return acc;
          },
          {},
        )
      : undefined,
    false,
    keyContext ?? 'general',
  );

  const { children, ...restButtonProps } = buttonProps;

  return (
    <GameButtonStyle
      data-game-button
      data-controller-default={
        (Array.isArray(keybinding) ? keybinding : [keybinding]).some(
          (key) => key === 'Enter' || key?.endsWith('.Enter'),
        )
          ? 'true'
          : undefined
      }
      fancyBorder={fancyBorder}
      selected={selected}
      responsiveText={responsiveText}
      data-selected={selected ? 'true' : undefined}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
        }
      }}
      ref={buttonRef}
      {...restButtonProps}
      onMouseEnter={(e) => {
        restButtonProps.onMouseEnter?.(e);
        playSfx('Hover');
      }}
      tabIndex={restButtonProps.tabIndex ?? 0}
      style={{
        ...(restButtonProps.style ?? {}),
        fontSize:
          ((restButtonProps.sx as Record<string, unknown>)?.fontSize as string | undefined) ??
          '120%',
        fontWeight: 400,
      }}
      onClick={(e) => {
        if (Date.now() - globalCooldown < 300) {
          return;
        }
        globalCooldown = Date.now();

        restButtonProps?.onClick?.(e);
      }}
    >
      {fancyBorder && !restButtonProps.disabled && <ButtonShineGlow />}
      {selected && (
        <Box
          component="span"
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            '& > span': {
              position: 'absolute',
              width: '24px',
              height: '24px',
              background: `url("${creationCorner}") no-repeat`,
            },
          }}
        >
          <Box component="span" sx={{ top: 0, left: 0 }} />
          <Box component="span" sx={{ top: 0, right: 0, transform: 'rotate(90deg)' }} />
          <Box component="span" sx={{ bottom: 0, right: 0, transform: 'rotate(180deg)' }} />
          <Box component="span" sx={{ bottom: 0, left: 0, transform: 'rotate(270deg)' }} />
        </Box>
      )}
      {responsiveText ? (
        <ResponsiveTypography sizeToContent fontSize="100%" sx={{ whiteSpace: 'nowrap' }}>
          {children}
        </ResponsiveTypography>
      ) : (
        children
      )}
    </GameButtonStyle>
  );
};

export const GameButton = React.forwardRef(GameButtonComponent);
