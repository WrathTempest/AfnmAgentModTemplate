import React, { useMemo } from 'react';
import { Box } from '@mui/material';

interface LifeProgressArcProps {
  /** 0..1 fill amount. */
  progress: number;
  /** Diameter (in px) of the arc's bounding box. */
  size: number;
  /** Distance from the SVG centre to the arc stroke (px). */
  arcRadius: number;
  /** Stroke width (px). Default 7. */
  strokeWidth?: number;
}

/**
 * Full-circle life-progress bar that wraps the central life-circle.
 * Fills clockwise from the TOP (12 o'clock). The fill stroke is a gold
 * gradient with a brighter inner highlight; small sparkle dots animate
 * a brightness pulse along the filled portion.
 */
export const LifeProgressArc: React.FC<LifeProgressArcProps> = ({
  progress,
  size,
  arcRadius,
  strokeWidth = 7,
}) => {
  const cx = size / 2;
  const cy = size / 2;
  const r = arcRadius;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, progress));
  const fillLen = clamped * circumference;

  // Sparkle dots distributed evenly around the circle. The fill starts
  // at the BOTTOM (6 o'clock) and goes clockwise, so sparkle positions
  // do the same: angle = pi/2 + tFraction * 2pi (screen coords, y-down).
  const SPARK_COUNT = 12;
  const sparks = useMemo(
    () =>
      Array.from({ length: SPARK_COUNT }, (_, i) => {
        const tFraction = (i + 0.5) / SPARK_COUNT;
        const a = Math.PI / 2 + tFraction * Math.PI * 2;
        const x = cx + r * Math.cos(a);
        const y = cy + r * Math.sin(a);
        return { x, y, t: tFraction, delay: i * 0.32 };
      }),
    [cx, cy, r],
  );

  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        '@keyframes lifeArcSparkle': {
          '0%, 100%': { opacity: 0.15, transform: 'scale(0.7)' },
          '50%': { opacity: 1, transform: 'scale(1.2)' },
        },
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'visible',
        }}
      >
        <defs>
          <linearGradient id="lifeArcFillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255, 235, 165, 1)" />
            <stop offset="55%" stopColor="rgba(255, 200, 100, 1)" />
            <stop offset="100%" stopColor="rgba(220, 165, 70, 1)" />
          </linearGradient>
          <filter id="lifeArcGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        {/* Background (unfilled) full ring */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="rgba(180, 150, 80, 0.25)"
          strokeWidth={strokeWidth}
        />

        {/* Fill group. SVG circles' default stroke-dasharray starts at
            3 o'clock and draws clockwise. Rotating +90 around the centre
            puts the start at 6 o'clock; clockwise drawing direction is
            preserved, so the fill grows bottom -> left -> top -> right
            -> back to bottom. */}
        <g transform={`rotate(90 ${cx} ${cy})`}>
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="url(#lifeArcFillGrad)"
            strokeWidth={strokeWidth + 4}
            strokeLinecap="round"
            strokeDasharray={`${fillLen} ${circumference}`}
            opacity={0.45}
            filter="url(#lifeArcGlow)"
          />
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="url(#lifeArcFillGrad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${fillLen} ${circumference}`}
            style={{
              transition: 'stroke-dasharray 0.45s ease',
            }}
          />
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="rgba(255, 250, 220, 0.9)"
            strokeWidth={Math.max(1, strokeWidth - 4)}
            strokeLinecap="round"
            strokeDasharray={`${fillLen} ${circumference}`}
            style={{
              transition: 'stroke-dasharray 0.45s ease',
            }}
          />
        </g>
      </svg>

      {/* Sparkle dots around the ring, only visible up to the current
          progress fraction. */}
      {sparks.map((s, i) => {
        const visible = clamped >= s.t;
        return (
          <Box
            key={i}
            sx={{
              position: 'absolute',
              width: 8,
              height: 8,
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(255,250,220,1) 0%, rgba(255,210,120,0.85) 45%, rgba(255,180,80,0) 100%)',
              pointerEvents: 'none',
            }}
            style={{
              left: s.x,
              top: s.y,
              opacity: visible ? undefined : 0,
              animation: visible
                ? `lifeArcSparkle 2.4s ease-in-out ${s.delay}s infinite`
                : undefined,
            }}
          />
        );
      })}
    </Box>
  );
};
