import { cssVariableStyle, inlineDimension } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import React, { ReactNode } from 'react';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { SoundEffectName } from '../../types/audio';
import { createCrosshatchPseudoElement, CROSSHATCH_PRESETS } from '../../util/crosshatchPatterns';

interface ActionBarButtonProps {
  children: ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  disabled?: boolean;
  clickSfx?: SoundEffectName;
  active?: boolean;
  controllerDefault?: boolean;
  size?: number;
  glowing?: boolean;
}

export const ActionBarButton: React.FC<ActionBarButtonProps> = ({
  children,
  onClick,
  disabled = false,
  clickSfx = 'ChangeTab',
  active = false,
  controllerDefault,
  size = 52,
  glowing = false,
}) => {
  const playSfx = usePlaySfx();

  const handleClick = (e: React.MouseEvent) => {
    if (disabled || e.detail === 0) return;
    playSfx(clickSfx);
    onClick?.(e);
  };

  return (
    <Box
      role="button"
      aria-disabled={disabled}
      tabIndex={0}
      data-controller-default={controllerDefault ? 'true' : undefined}
      onClick={handleClick}
      onMouseEnter={() => !disabled && playSfx('Hover')}
      sx={{
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        transition: 'all 0.2s ease',
        padding: '3px',
        '&:where([data-afnm-actionbarbutton-style-1-0="false"]):hover': {
          transform: 'scale(1.05)',
          boxShadow: `
                0 0 16px rgba(212, 175, 55, 0.5),
                0 0 32px rgba(212, 175, 55, 0.2),
                inset 0 1px 1px rgba(255, 255, 255, 0.3)
              `,
        },
        '&:where([data-afnm-actionbarbutton-style-1-1="false"]):active': {
          transform: 'scale(0.98)',
        },
        boxShadow: 'var(--afnm-cascade-actionbarbutton-0-0)',
      }}
      style={cssVariableStyle({
        width: inlineDimension(size),
        height: inlineDimension(size),
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.4 : 1,
        background: `
          linear-gradient(
            145deg,
            ${active ? '#f4e4bc' : '#c9a227'} 0%,
            ${active ? '#d4af37' : '#8b7320'} 50%,
            ${active ? '#c9a227' : '#6b5a1a'} 100%
          )
        `,
        '--afnm-cascade-actionbarbutton-0-0': active
          ? `
            0 0 12px rgba(212, 175, 55, 0.6),
            0 0 24px rgba(212, 175, 55, 0.3),
            inset 0 1px 1px rgba(255, 255, 255, 0.3)
          `
          : `
            0 2px 4px rgba(0, 0, 0, 0.4),
            inset 0 1px 1px rgba(255, 255, 255, 0.2)
          `,
      })}
      data-afnm-actionbarbutton-style-1-0={disabled ? 'true' : 'false'}
      data-afnm-actionbarbutton-style-1-1={disabled ? 'true' : 'false'}
    >
      {/* Inner button face */}
      <Box
        sx={{
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: 'var(--afnm-actionbarbutton-1-0)',
          fontSize: '1.5rem',
          transition: 'all 0.3s ease',
          // Crosshatch pattern
          '&::before': disabled
            ? {}
            : createCrosshatchPseudoElement({
                ...CROSSHATCH_PRESETS.iconButton,
                mask: 'circle',
                borderRadius: '50%',
                inset: '0',
                opacity: active ? ([0.1, 0.08] as [number, number]) : undefined,
              }),
          // Inner gold border ring with glow animation
          '&::after': {
            content: '""',
            position: 'absolute',
            top: '3px',
            left: '3px',
            right: '3px',
            bottom: '3px',
            border: 'var(--afnm-actionbarbutton-1-1)',
            borderRadius: '50%',
            pointerEvents: 'none',
            boxShadow: 'var(--afnm-actionbarbutton-1-2)',
            animation: 'var(--afnm-finish-actionbarbutton-1-0)',
            willChange: active || glowing ? 'opacity' : undefined,
          },
          '@keyframes goldPulse': {
            '0%, 100%': {
              opacity: 0.65,
            },
            '50%': {
              opacity: 1,
            },
          },
          '@keyframes goldActivePulse': {
            '0%, 100%': {
              opacity: 0.65,
            },
            '50%': {
              opacity: 1,
            },
          },
        }}
        style={cssVariableStyle({
          '--afnm-finish-actionbarbutton-1-0': active
            ? 'goldActivePulse 1.5s ease-in-out infinite'
            : glowing
              ? 'goldPulse 2s ease-in-out infinite'
              : 'none',
          '--afnm-actionbarbutton-1-0': active
            ? `
              inset 0 0 25px rgba(255, 255, 200, 0.5),
              inset 0 0 50px rgba(255, 215, 0, 0.3),
              inset 0 2px 4px rgba(255, 255, 255, 0.4),
              inset 0 -2px 4px rgba(0, 0, 0, 0.2)
            `
            : glowing
              ? `
                inset 0 0 20px rgba(212, 175, 55, 0.6),
                inset 0 0 40px rgba(212, 175, 55, 0.3),
                inset 0 0 60px rgba(212, 175, 55, 0.15)
              `
              : `
                inset 0 2px 4px rgba(0, 0, 0, 0.5),
                inset 0 -1px 2px rgba(255, 255, 255, 0.05)
              `,
          '--afnm-actionbarbutton-1-1': active
            ? '2px solid rgba(255, 255, 220, 1)'
            : glowing
              ? '2px solid rgba(255, 215, 0, 1)'
              : '1px solid rgba(212, 175, 55, 0.4)',
          '--afnm-actionbarbutton-1-2': active
            ? `
                0 0 25px rgba(255, 255, 220, 1),
                0 0 50px rgba(255, 215, 0, 0.8),
                inset 0 0 25px rgba(255, 255, 220, 0.7)
              `
            : glowing
              ? `
                  0 0 15px rgba(255, 215, 0, 1),
                  0 0 30px rgba(255, 215, 0, 0.7),
                  inset 0 0 15px rgba(255, 215, 0, 0.6)
                `
              : 'none',
          background: active
            ? `
              radial-gradient(
                ellipse at 30% 30%,
                rgba(255, 235, 150, 0.95) 0%,
                rgba(255, 215, 0, 0.9) 20%,
                rgba(212, 175, 55, 0.85) 50%,
                rgba(180, 140, 40, 0.8) 80%,
                rgba(140, 110, 30, 0.75) 100%
              )
            `
            : `
              radial-gradient(
                ellipse at center,
                rgba(0, 0, 0, 0.98) 0%,
                rgba(5, 5, 5, 0.95) 30%,
                rgba(10, 10, 10, 0.93) 50%,
                rgba(15, 15, 15, 0.91) 70%,
                rgba(20, 20, 20, 0.9) 100%
              )
            `,
          color: disabled ? 'rgba(244, 228, 188, 0.4)' : active ? 'rgba(80, 60, 20, 1)' : '#f4e4bc',
        })}
      >
        {children}
      </Box>
    </Box>
  );
};
