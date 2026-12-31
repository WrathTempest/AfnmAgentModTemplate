import { inlineDimension } from '../../util/inlineStyles';
import React, { useMemo } from 'react';
import { Box } from '@mui/material';
import { FORMATION_CARVE, FORMATION_GOLD_DEEP } from './FormationParchment';

interface Cell {
  id: string;
  x: number;
  y: number;
}

interface FormationCarvedGroovesProps {
  cells: Cell[];
  // Grid placement primitives (not the cellLeft/cellTop closures) so this
  // memoized component's props stay reference-stable across the parent's
  // pan / hover / drag re-renders. cellLeft(x) = (x - minX) * stride + xStart.
  minX: number;
  minY: number;
  xStart: number;
  yStart: number;
  stride: number;
  tileSize: number;
}

interface GrooveSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

// Each socket is a circular cavity; the carved channel only spans the gap
// BETWEEN sockets so empty cells stay clean.
export const FormationCarvedGrooves: React.FC<FormationCarvedGroovesProps> = React.memo(
  ({ cells, minX, minY, xStart, yStart, stride, tileSize }) => {
    const socketR = tileSize * 0.44;
    const cellLeft = (x: number) => (x - minX) * stride + xStart;
    const cellTop = (y: number) => (y - minY) * stride + yStart;

    const segments = useMemo<GrooveSegment[]>(() => {
      const present = new Set<string>();
      cells.forEach((c) => present.add(`${c.x},${c.y}`));
      const out: GrooveSegment[] = [];
      for (const c of cells) {
        const cxScreen = cellLeft(c.x) + tileSize / 2;
        const cyScreen = cellTop(c.y) + tileSize / 2;
        if (present.has(`${c.x + 1},${c.y}`)) {
          const nx = cellLeft(c.x + 1) + tileSize / 2;
          out.push({
            x1: cxScreen + socketR,
            y1: cyScreen,
            x2: nx - socketR,
            y2: cyScreen,
          });
        }
        if (present.has(`${c.x},${c.y + 1}`)) {
          const ny = cellTop(c.y + 1) + tileSize / 2;
          out.push({
            x1: cxScreen,
            y1: cyScreen + socketR,
            x2: cxScreen,
            y2: ny - socketR,
          });
        }
      }
      return out;
    }, [cells, minX, minY, xStart, yStart, stride, tileSize, socketR]);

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
          zIndex: 0,
        }}
      >
        <svg
          width={w}
          height={h}
          style={{
            overflow: 'visible',
          }}
        >
          {segments.map((s, i) => (
            <g key={i}>
              <line
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                stroke={FORMATION_CARVE}
                strokeWidth={3}
                strokeLinecap="round"
                opacity={0.95}
              />
              <line
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                stroke={FORMATION_GOLD_DEEP}
                strokeWidth={0.7}
                strokeLinecap="round"
                opacity={0.55}
              />
            </g>
          ))}
        </svg>
      </Box>
    );
  },
);
