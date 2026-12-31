import { useId } from 'react';
import { Box } from '@mui/material';
import cracksImage from '../../assets/mine/cracks.png';
import type { MineCanvasProps } from './MineCanvasTypes';

/** Restore the chart's through-rock landmark cue independently of visible nodes. */
export function MineUniqueSignals({
  points,
  quality,
  paused,
}: {
  points: NonNullable<MineCanvasProps['uniqueSignals']>;
  quality: MineCanvasProps['quality'];
  paused?: boolean;
}) {
  const id = useId();
  if (quality === 'off') return null;
  return (
    <>
      {points.map((point) => {
        const mask = `${id}-${point.x}-${point.y}`;
        return (
          <Box
            component="svg"
            key={`${point.x},${point.y}`}
            data-mine-unique-signal
            aria-hidden="true"
            width={600}
            height={600}
            viewBox="0 0 600 600"
            sx={{
              position: 'absolute',
              left: point.x * 75 - 273.75,
              top: point.y * 75 - 270,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 0 5px cyan)',
              '& .mine-landmark-pulse': {
                transformOrigin: '300px 300px',
                animation: quality === 'low' ? 'none' : 'mine-landmark-pulse 10s linear infinite',
                animationPlayState: paused ? 'paused' : 'running',
              },
              '@keyframes mine-landmark-pulse': {
                '0%': { transform: 'scale(0)', opacity: 0 },
                '10%': { opacity: 0.4 },
                '100%': { transform: 'scale(1)', opacity: 0.4 },
              },
              '@media (prefers-reduced-motion: reduce)': {
                '& .mine-landmark-pulse': { animation: 'none' },
              },
            }}
          >
            <defs>
              <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="600">
                <image
                  href={cracksImage}
                  width="600"
                  height="600"
                  style={{ filter: 'invert(1)' }}
                />
              </mask>
            </defs>
            <g mask={`url(#${mask})`}>
              <g className="mine-landmark-pulse" opacity="0.4">
                <circle cx="300" cy="300" r="280" stroke="cyan" fill="none" strokeWidth="30" />
                <circle cx="300" cy="300" r="290" stroke="white" fill="none" strokeWidth="15" />
              </g>
            </g>
          </Box>
        );
      })}
    </>
  );
}
