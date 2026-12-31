import { Box } from '@mui/material';
import React, { ReactNode, useContext, useRef } from 'react';
import Prando from 'prando';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { createCrosshatchPseudoElement, CROSSHATCH_PRESETS } from '../../util/crosshatchPatterns';
import { useGameButtonAction } from '../../mcp/useGameButtonAction';
import { GameDialogDepthContext } from '../../components/game/GameDialogDepthContext';

export interface PortalComponentProps {
  img: string;
  secondaryImg?: string;
  header?: ReactNode;
  footer?: ReactNode;
  onClick: () => void;
  rng: Prando;
  tooltip?: ReactNode;
  ariaLabel: string;
}

export const PortalComponent: React.FC<PortalComponentProps> = (props) => {
  const playSfx = usePlaySfx();
  const actionRef = useRef<HTMLDivElement>(null);
  const scope = useContext(GameDialogDepthContext);
  useGameButtonAction(actionRef, scope?.priority ?? scope?.depth ?? 0, false, () => {
    playSfx('BreakthroughItemRemove');
    props.onClick();
  }, props.ariaLabel);
  const inner = (
    <Box
      id="portal"
      ref={actionRef}
      role="button"
      tabIndex={0}
      aria-label={props.ariaLabel}
      onClick={() => {
        playSfx('BreakthroughItemRemove');
        props.onClick();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          playSfx('BreakthroughItemRemove');
          props.onClick();
        }
      }}
      onMouseEnter={() => {
        playSfx('Hover');
      }}
      sx={{
        position: "relative",
        alignSelf: 'center',
        cursor: 'pointer',

        '&:hover': {
          transform: 'scale3d(1.1, 1.1, 1)',
        },

        animation: '0.5s portalAppear',

        '@keyframes portalAppear': {
          '0%': {
            transform: 'scale3d(0,0,1)',
          },
          '100%': {
            transform: 'scale3d(1,1,1)',
          },
        }
      }}>
      <Box
        style={{
          animation: `float ${props.rng.next(5, 12)}s linear infinite`,
          animationDelay: `-${props.rng.next(0, 30)}s`,
        }}
        sx={{
          position: "relative",

          '@keyframes float': {
            '0%, 100%': {
              transform: 'translate3d(0px, 0px, 0)',
            },
            '50%': {
              transform: 'translate3d(0px, -5px, 0)',
            },
          }
        }}>
        <Box
          component="img"
          src={props.img}
          alt=""
          style={{
            animation: `${props.rng.next(100, 120)}s spin linear infinite`,
            animationDelay: `-${props.rng.next(0, 120)}s`,
          }}
          sx={{
            width: "250px",
            height: "250px",
            objectFit: 'contain',

            '@keyframes spin': {
              '0%': {
                transform: 'rotate3d(0,0,1,0turn)',
              },
              '100%': {
                transform: 'rotate3d(0,0,1,1turn)',
              },
            }
          }} />
        {props.secondaryImg && (
          <Box
            component="img"
            src={props.secondaryImg}
            alt=""
            sx={{
              width: "100px",
              height: "100px",
              position: "absolute",
              bottom: 0,
              right: 0,
              objectFit: 'contain'
            }} />
        )}
      </Box>
      {props.footer && (
        <Box
          sx={{
            position: "absolute",
            width: "100%",
            left: 0,
            bottom: 25,
            display: "flex",
            justifyContent: "center"
          }}>
          <Box
            sx={{
              display: "flex",
              background: 'rgb(20,20,20)',
              border: '5px outset goldenrod',
              px: 2,
              py: 1,
              position: 'relative',

              '&::before': createCrosshatchPseudoElement({
                ...CROSSHATCH_PRESETS.button,
                mask: 'rectangle',
                borderRadius: '4px',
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
                borderRadius: '2px',
                pointerEvents: 'none',
              }
            }}>
            {props.footer}
          </Box>
        </Box>
      )}

      {props.header && (
        <Box
          sx={{
            position: "absolute",
            width: "100%",
            left: 0,
            top: 25,
            display: "flex",
            justifyContent: "center"
          }}>
          <Box
            sx={{
              display: "flex",
              background: 'rgb(20,20,20)',
              border: '5px outset goldenrod',
              px: 2,
              py: 1,
              position: 'relative',

              '&::before': createCrosshatchPseudoElement({
                ...CROSSHATCH_PRESETS.button,
                mask: 'rectangle',
                borderRadius: '4px',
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
                borderRadius: '2px',
                pointerEvents: 'none',
              }
            }}>
            {props.header}
          </Box>
        </Box>
      )}
    </Box>
  );
  if (!props.tooltip) return inner;
  return (
    <GameTooltip provider={() => <GameTooltipBox>{props.tooltip}</GameTooltipBox>}>
      {inner}
    </GameTooltip>
  );
};
