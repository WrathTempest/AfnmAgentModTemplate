import { type CSSVariableStyle } from '../../util/inlineStyles';
import { Typography, SxProps, Theme } from '@mui/material';
import { ReactNode } from 'react';

interface FloatingMessageProps {
  children: ReactNode;
  color?: string;
  isCritical?: boolean;
  isCombo?: boolean;
  comboCount?: number;
  sx?: SxProps<Theme>;
  // Per-instance varying geometry (position, animation duration) must go through
  // inline style, not sx: sx serializes to a hashed emotion class that is injected
  // into the document stylesheet and never freed, so a unique value per message
  // (as position/lifetime are) leaks a permanent CSS rule for every floating
  // number ever shown. See project_mui_sx_dynamic_geometry_perf memory.
  style?: CSSVariableStyle;
  fontWeight?: number;
  fontSize?: string;
}

export const FloatingMessage: React.FC<FloatingMessageProps> = ({
  children,
  color,
  isCritical = false,
  isCombo = false,
  comboCount = 0,
  sx = {},
  style,
  fontWeight,
  fontSize,
}) => {
  const animationType = isCritical
    ? 'criticalMessageAnim'
    : isCombo
      ? 'comboMessageAnim'
      : 'messageAnim';

  const finalFontSize =
    fontSize ||
    (isCritical
      ? '200%'
      : isCombo && comboCount > 0
        ? `${100 + Math.min(comboCount * 10, 100)}%`
        : '150%');

  const finalFontWeight = fontWeight || (isCritical ? 800 : isCombo ? 700 : 600);

  const baseTextShadow = '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000';
  const finalTextShadow = isCritical ? `0 0 15px currentColor, ${baseTextShadow}` : baseTextShadow;

  return (
    <Typography
      style={{
        animation: `${animationType} var(--anim) normal`,
        fontSize: finalFontSize,
        fontWeight: finalFontWeight,
        color: color,
        textShadow: finalTextShadow,
        ...style,
      }}
      sx={{
        animationFillMode: 'forwards',
        ...sx,
        '@keyframes messageAnim': {
          '0%': { transform: 'translate3d(-50%, 0, 0)', opacity: 1 },
          '75%': { transform: 'translate3d(-50%, -7.5px, 0)', opacity: 1 },
          '100%': { transform: 'translate3d(-50%, -10px, 0)', opacity: 0 },
        },
        '@keyframes criticalMessageAnim': {
          '0%': {
            transform: 'translate3d(-50%, 0, 0) scale(0.5) rotate(-5deg)',
            opacity: 0,
          },
          '30%': {
            transform: 'translate3d(-50%, -5px, 0) scale(1.3) rotate(2deg)',
            opacity: 1,
          },
          '70%': {
            transform: 'translate3d(-50%, -10px, 0) scale(1.1) rotate(-1deg)',
            opacity: 1,
          },
          '100%': {
            transform: 'translate3d(-50%, -15px, 0) scale(1) rotate(0deg)',
            opacity: 0,
          },
        },
        '@keyframes comboMessageAnim': {
          '0%': { transform: 'translate3d(-50%, 0, 0) scale(0.8)', opacity: 0 },
          '20%': { transform: 'translate3d(-50%, -3px, 0) scale(1.2)', opacity: 1 },
          '75%': { transform: 'translate3d(-50%, -8px, 0) scale(1)', opacity: 1 },
          '100%': { transform: 'translate3d(-50%, -12px, 0) scale(0.9)', opacity: 0 },
        },
      }}
    >
      {children}
    </Typography>
  );
};
