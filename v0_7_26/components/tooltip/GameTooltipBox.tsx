import { useTheme } from '@mui/material/styles';
import { Paper, Portal } from '@mui/material';
import React, { PropsWithChildren, useContext } from 'react';
import { GameTooltipContext } from './tooltipContext';
import { GameTooltipBoxProps } from '../../types/components';

export const GameTooltipBox: React.FC<PropsWithChildren<GameTooltipBoxProps>> = (props) => {
  const dynamicStyleTheme = useTheme();

  const context = useContext(GameTooltipContext);

  if (context.inline) {
    return <>{props.children}</>;
  }

  if (props.isAux) {
    return (
      context.auxContainer && (
        <Portal container={() => context.auxContainer!}>
          <Paper
            sx={(theme) => ({
              p: 1,
              mx: 1,
              maxWidth: '600px',
              background:
                theme.palette.mode === 'dark' ? 'rgba(58, 52, 46, 0.98)' : 'rgba(200,200,200,0.98)',
              overflow: 'hidden',
              zIndex: 999999,
              pointerEvents: 'none',
              userSelect: 'none',
            })}
            style={{
              border: props.outlineColour
                ? `2px solid ${props.outlineColour}`
                : `2px outset ${dynamicStyleTheme.palette.mode === 'dark' ? 'rgba(53, 20, 4, 1)' : 'rgba(77, 40, 6, 1)'}`,
            }}
          >
            {props.children}
          </Paper>
        </Portal>
      )
    );
  } else if (props.isSecondary) {
    return (
      context.auxContainer && (
        <Portal container={() => context.auxContainer!}>
          <Paper
            sx={(theme) => ({
              p: 1,
              mx: 1,
              maxWidth: '600px',
              background:
                theme.palette.mode === 'dark' ? 'rgba(50, 45, 40, 0.98)' : 'rgba(180,190,180,0.98)',
              border: `2px outset ${theme.palette.mode === 'dark' ? 'rgba(53, 20, 4, 1)' : 'rgba(77, 40, 6, 1)'}`,
              overflow: 'hidden',
              zIndex: 999999,
              pointerEvents: 'none',
              userSelect: 'none',
            })}
          >
            {props.children}
          </Paper>
        </Portal>
      )
    );
  } else {
    return (
      context.mainContainer && (
        <Portal container={() => context.mainContainer!}>
          <Paper
            sx={(theme) => ({
              p: 1,
              mx: 1,
              background:
                theme.palette.mode === 'dark' ? 'rgba(58, 52, 46, 0.98)' : 'rgba(230,230,230,0.98)',
              border: `2px outset ${theme.palette.mode === 'dark' ? 'rgba(77, 40, 6, 1)' : 'rgba(62, 39, 35, 1)'}`,
              overflow: 'hidden',
              zIndex: 999999,
              pointerEvents: 'none',
              userSelect: 'none',
            })}
            style={{
              maxWidth: props.removeWidthLimit ? undefined : '700px',
            }}
          >
            {props.children}
          </Paper>
        </Portal>
      )
    );
  }
};
