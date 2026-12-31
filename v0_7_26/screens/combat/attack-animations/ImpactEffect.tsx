import { inlineDimension } from '../../../util/inlineStyles';
import { Box } from '@mui/material';
import React from 'react';
import { entityAnchor } from './entityAnchor';

interface ImpactEffectProps {
  target: DOMRect;
  showImpact: boolean;
  color: string;
  vfxQuality: 'low' | 'medium' | 'high';
  getSafeDuration: (baseDuration: number) => number;
}

const ImpactEffect: React.FC<ImpactEffectProps> = ({
  target,
  showImpact,
  color,
  vfxQuality,
  getSafeDuration,
}) => {
  if (!showImpact || !target) return null;

  const impactSize = vfxQuality === 'high' ? 120 : 80;
  const { x: anchorX, y: anchorY } = entityAnchor(target);

  const createStarPath = (size: number) => {
    const center = size / 2;
    const outerRadius = size * 0.4;
    const innerRadius = size * 0.15;
    const points = 8;
    let path = '';

    for (let i = 0; i < points * 2; i++) {
      const angle = (i * Math.PI) / points;
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const x = center + Math.cos(angle) * radius;
      const y = center + Math.sin(angle) * radius;

      if (i === 0) {
        path += `M ${x} ${y}`;
      } else {
        path += ` L ${x} ${y}`;
      }
    }
    path += ' Z';
    return path;
  };

  return (
    <Box
      // Position follows the target's on-screen rect, so it stays on inline
      // `style`; an `sx` position would mint a new emotion class per impact.
      style={{
        width: inlineDimension(impactSize),
        height: inlineDimension(impactSize),
        animation: `impactStarFlash ${getSafeDuration(150)}ms ease-out ${getSafeDuration(100)}ms`,
        left: anchorX - impactSize / 2,
        top: anchorY - impactSize / 2,
      }}
      sx={{
        position: 'fixed',
        zIndex: 9998,
        pointerEvents: 'none',
        '@keyframes impactStarFlash': {
          '0%': {
            transform: 'scale(0.1) rotate(0deg)',
            opacity: 1,
          },
          '30%': {
            transform: 'scale(1) rotate(45deg)',
            opacity: 0.9,
          },
          '100%': {
            transform: 'scale(1.8) rotate(90deg)',
            opacity: 0,
          },
        },
      }}
    >
      <svg width="100%" height="100%" viewBox={`0 0 ${impactSize} ${impactSize}`}>
        <defs>
          <radialGradient id="star-gradient">
            <stop offset="0%" stopColor={color} stopOpacity="1" />
            <stop offset="50%" stopColor={color} stopOpacity="0.7" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </radialGradient>
        </defs>
        <path
          d={createStarPath(impactSize)}
          fill="url(#star-gradient)"
          stroke={color}
          strokeWidth="2"
        />
      </svg>
    </Box>
  );
};

export default React.memo(ImpactEffect);
