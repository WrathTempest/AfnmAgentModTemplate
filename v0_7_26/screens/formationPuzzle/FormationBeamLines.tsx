import { inlineDimension } from '../../util/inlineStyles';
import React, { useId } from 'react';
import { Box } from '@mui/material';
import { QiSegment } from './FormationQiCanvas';
import { FORMATION_GOLD, FORMATION_GOLD_BRIGHT } from './FormationParchment';

interface FormationBeamLinesProps {
  segments: QiSegment[];
}

// Plain straight-line fallback for the qi beams, used when VFX quality is below
// maximum (no WebGL shader). Drawn as an SVG in the same container coordinate
// space as the WebGL canvas, so it pans and zooms with the grid. Connected
// beams read as a bright gold core over a softer wide glow; disconnected beams
// taper to nothing along their length (mirroring the WebGL shader's length
// fade) so they read as a half-formed conduit rather than a beam that reaches
// its target.
export const FormationBeamLines: React.FC<FormationBeamLinesProps> = React.memo(({ segments }) => {
  const uid = useId();
  if (segments.length === 0) return null;
  const w = typeof window !== 'undefined' ? window.innerWidth : 1920;
  const h = typeof window !== 'undefined' ? window.innerHeight : 1080;
  return (
    <Box
      style={{
        width: inlineDimension(w),
        height: inlineDimension(h),
      }}
      sx={{
        position: 'absolute',
        left: 0,
        top: 0,
        pointerEvents: 'none',
        zIndex: 1,
      }}
    >
      <svg
        width={w}
        height={h}
        style={{
          overflow: 'visible',
        }}
      >
        <defs>
          {segments.map((s, i) =>
            s.connected ? null : (
              // Fade aligned with the beam: full gold at the source, tapering
              // along the clamped stub but held at a visible floor so the
              // half-formed conduit still reads clearly at low VFX (the WebGL
              // shader leans on glow and motion to stay visible; this line
              // can't, so it keeps a solid tail). userSpaceOnUse so the stops
              // track the segment.
              <linearGradient
                key={i}
                id={`${uid}-fade-${i}`}
                gradientUnits="userSpaceOnUse"
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
              >
                <stop offset="0%" stopColor={FORMATION_GOLD_BRIGHT} stopOpacity={0.95} />
                <stop offset="70%" stopColor={FORMATION_GOLD_BRIGHT} stopOpacity={0.7} />
                <stop offset="100%" stopColor={FORMATION_GOLD} stopOpacity={0.4} />
              </linearGradient>
            ),
          )}
        </defs>
        {segments.map((s, i) =>
          s.connected ? (
            <g key={i}>
              <line
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                stroke={FORMATION_GOLD}
                strokeWidth={8}
                strokeLinecap="round"
                opacity={0.45}
              />
              <line
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                stroke={FORMATION_GOLD_BRIGHT}
                strokeWidth={3.5}
                strokeLinecap="round"
                opacity={1}
              />
            </g>
          ) : (
            // Same two-layer soft-glow + core as connected beams so the stub is
            // unmistakable at low VFX, just dimmer via the tapering gradient.
            <g key={i}>
              <line
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                stroke={FORMATION_GOLD}
                strokeWidth={7}
                strokeLinecap="round"
                opacity={0.3}
              />
              <line
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                stroke={`url(#${uid}-fade-${i})`}
                strokeWidth={3.5}
                strokeLinecap="round"
              />
            </g>
          ),
        )}
      </svg>
    </Box>
  );
});
