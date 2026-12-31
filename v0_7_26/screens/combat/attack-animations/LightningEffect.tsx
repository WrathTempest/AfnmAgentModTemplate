import { Box } from '@mui/material';
import React from 'react';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { useAnimSfx } from '../../../components/audio/useAnimSfx';
import { entityAnchor } from './entityAnchor';

interface LightningEffectProps {
  source: DOMRect;
  target: DOMRect;
  color: string;
  getSafeDuration: (baseDuration: number) => number;
}

const LightningEffect: React.FC<LightningEffectProps> = ({
  source,
  target,
  color,
  getSafeDuration,
}) => {
  const playSfx = usePlaySfx();
  useAnimSfx('CloudAttack', true, playSfx);

  const createLightningPath = (source: DOMRect, target: DOMRect): string => {
    const { x: sx, y: sy } = entityAnchor(source);
    const { x: tx, y: ty } = entityAnchor(target);

    const segments = Math.floor(Math.sqrt((tx - sx) ** 2 + (ty - sy) ** 2) / 40);
    const deltaX = (tx - sx) / segments;
    const deltaY = (ty - sy) / segments;

    let path = `M${sx},${sy}`;

    for (let i = 1; i <= segments; i++) {
      const x = sx + deltaX * i + (Math.random() - 0.5) * 30;
      const y = sy + deltaY * i + (Math.random() - 0.5) * 30;
      path += ` L${x},${y}`;
    }

    path += ` L${tx},${ty}`;
    return path;
  };

  const lightningPath = createLightningPath(source, target);

  return (
    <Box
      sx={{
        position: 'fixed',
        width: '100vw',
        height: '100vh',
        top: 0,
        left: 0,
        opacity: 0,
        zIndex: 9999,
        pointerEvents: 'none',
        [`@keyframes lightningFlash`]: {
          '0%': {
            opacity: 0,
          },
          '10%': {
            opacity: 1,
          },
          '30%': {
            opacity: 0.8,
          },
          '50%': {
            opacity: 1,
          },
          '100%': {
            opacity: 0,
          },
        },
      }}
      style={{
        animation: `lightningFlash ${getSafeDuration(100)}ms ease-out`,
      }}
    >
      <svg width="100%" height="100%">
        <defs>
          <filter id="lightning-glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          fill="transparent"
          stroke={color}
          strokeWidth="4"
          filter="url(#lightning-glow)"
          d={lightningPath}
        />
        <path fill="transparent" stroke="white" strokeWidth="2" d={lightningPath} />
      </svg>
    </Box>
  );
};

export default React.memo(LightningEffect);
