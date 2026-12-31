import { Box } from '@mui/material';
import React from 'react';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { useAnimSfx } from '../../../components/audio/useAnimSfx';
import { entityAnchor } from './entityAnchor';

interface GoldenGlowEffectProps {
  source: DOMRect;
  target: DOMRect;
  createProjectilePath: (source: DOMRect, target: DOMRect) => string;
  getSafeDuration: (baseDuration: number) => number;
}

const GoldenGlowEffect: React.FC<GoldenGlowEffectProps> = ({ source, target, getSafeDuration }) => {
  const playSfx = usePlaySfx();
  useAnimSfx('FistAttack', true, playSfx);

  const { x: sx, y: sy } = entityAnchor(source);
  const { x: tx, y: ty } = entityAnchor(target);

  const _angle = Math.atan2(ty - sy, tx - sx);
  const distance = Math.sqrt((tx - sx) ** 2 + (ty - sy) ** 2);
  const duration = getSafeDuration(200);

  // Create deterministic but unique random seed based on coordinates
  const seed = Math.abs(sx + sy + tx + ty) % 1000;
  const random = (index: number) => {
    // Simple deterministic pseudo-random function
    const x = Math.sin(seed + index * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };

  // Generate arc parameters once for all segments to follow same path
  const arcHeight = distance * (0.1 + random(0) * 0.2); // 10-30% of distance
  const arcDirection = random(1) > 0.5 ? 1 : -1; // Random curve direction
  const perpX = (-(ty - sy) / distance) * arcDirection; // Perpendicular to line direction
  const perpY = ((tx - sx) / distance) * arcDirection;

  return (
    <Box
      sx={{
        position: 'fixed',
        width: '100vw',
        height: '100vh',
        top: 0,
        left: 0,
        zIndex: 9999,
        pointerEvents: 'none',
      }}
    >
      <svg width="100%" height="100%">
        <defs>
          <filter id="golden-crackle-glow">
            <feGaussianBlur stdDeviation="6" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="crackle-gradient">
            <stop offset="0%" stopColor="#FFD700" stopOpacity="1" />
            <stop offset="50%" stopColor="#FFA500" stopOpacity="1" />
            <stop offset="100%" stopColor="#FF8C00" stopOpacity="0.8" />
          </linearGradient>
        </defs>

        {/* Smooth golden arc - appears progressively */}
        {(() => {
          // Create smooth curve path using quadratic bezier
          const midX = sx + (tx - sx) * 0.5;
          const midY = sy + (ty - sy) * 0.5;
          const controlX = midX + perpX * arcHeight;
          const controlY = midY + perpY * arcHeight;

          const curvePath = `M ${sx} ${sy} Q ${controlX} ${controlY} ${tx} ${ty}`;

          return (
            <g>
              {/* Main arc */}
              <path
                d={curvePath}
                fill="none"
                stroke="url(#crackle-gradient)"
                strokeWidth="12"
                filter="url(#golden-crackle-glow)"
                opacity="0"
                style={{
                  animation: `arcBurst ${duration}ms ease-out`,
                }}
              />
              {/* Bright core */}
              <path
                d={curvePath}
                fill="none"
                stroke="#FFFF99"
                strokeWidth="5"
                opacity="0"
                style={{
                  animation: `arcCore ${duration}ms ease-out 20ms`,
                }}
              />
            </g>
          );
        })()}

        {/* Impact explosion */}
        <circle
          cx={tx}
          cy={ty}
          r="0"
          fill="#FFD700"
          opacity="0"
          style={{
            animation: `crackleImpact ${duration * 0.3}ms ease-out ${duration * 0.8}ms`,
          }}
        />
      </svg>

      <style>
        {`
          @keyframes arcBurst {
            0% {
              opacity: 0;
              stroke-width: 4;
            }
            20% {
              opacity: 1;
              stroke-width: 15;
            }
            70% {
              opacity: 1;
              stroke-width: 12;
            }
            100% {
              opacity: 0;
              stroke-width: 8;
            }
          }

          @keyframes arcCore {
            0% {
              opacity: 0;
              stroke-width: 2;
            }
            30% {
              opacity: 1;
              stroke-width: 8;
            }
            80% {
              opacity: 1;
              stroke-width: 5;
            }
            100% {
              opacity: 0;
              stroke-width: 3;
            }
          }

          @keyframes crackleImpact {
            0% {
              r: 0;
              opacity: 0;
            }
            50% {
              r: 35;
              opacity: 0.9;
            }
            100% {
              r: 55;
              opacity: 0;
            }
          }
        `}
      </style>
    </Box>
  );
};

export default React.memo(GoldenGlowEffect);
