import { Box, useTheme } from '@mui/material';
import { Fragment, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { PhysicalStatistic } from '../../../types/stat';
import { forgingControlUnit, getForgingLabels } from './bodyForgingLayout';

interface Props {
  stats?: readonly PhysicalStatistic[];
  animateIn?: boolean;
  isActive: (stat: PhysicalStatistic) => boolean;
  renderLabel: (stat: PhysicalStatistic) => ReactNode;
}

/** Shared leader lines and label positions for the cultivation body diagram. */
export function BodyStatLabels({ stats, isActive, renderLabel, animateIn = false }: Props) {
  const diagramRef = useRef<HTMLDivElement>(null);
  const [diagramWidth, setDiagramWidth] = useState(1000);
  const labels = useMemo(
    () => getForgingLabels(diagramWidth).filter(({ stat }) => !stats || stats.includes(stat)),
    [diagramWidth, stats],
  );
  const darkMode = useTheme().palette.mode === 'dark';
  useLayoutEffect(() => {
    const diagram = diagramRef.current;
    if (!diagram) return;
    const measure = () => {
      const width = diagram.getBoundingClientRect().width;
      if (width > 0) setDiagramWidth(width);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(diagram);
    return () => observer.disconnect();
  }, []);

  return (
    <Box
      ref={diagramRef}
      sx={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        '@keyframes cultivationLabelLine': {
          from: { opacity: 0, strokeDashoffset: 1 },
          to: { opacity: 1, strokeDashoffset: 0 },
        },
        '@keyframes cultivationLabelReveal': {
          from: { opacity: 0, transform: 'translateY(8px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      }}
    >
      {labels.map(({ stat, points, x, y, side }, index) => {
        const color = isActive(stat)
          ? darkMode
            ? '#ffd666'
            : '#926019'
          : darkMode
            ? '#a2aaa7'
            : '#665c4e';
        return (
          <Fragment key={stat}>
            <Box
              component="svg"
              aria-hidden
              viewBox="0 0 1000 850"
              preserveAspectRatio="none"
              sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            >
              <polyline
                pathLength={1}
                points={points.map(([px, py]) => `${px},${py}`).join(' ')}
                fill="none"
                stroke={color}
                strokeWidth="1"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                opacity="0.8"
                style={
                  animateIn
                    ? {
                        strokeDasharray: 1,
                        animation: `cultivationLabelLine 650ms ease-out ${index * 80}ms both`,
                      }
                    : undefined
                }
              />
            </Box>
            <Box
              aria-hidden
              sx={{
                position: 'absolute',
                left: `${points[points.length - 1][0] / 10}%`,
                top: `${points[points.length - 1][1] / 8.5}%`,
                width: `calc(${forgingControlUnit} * 0.9)`,
                height: `calc(${forgingControlUnit} * 0.9)`,
                minWidth: 6,
                minHeight: 6,
                border: `1px solid ${color}`,
                background: '#26221c',
                transform: 'translate(-50%,-50%) rotate(45deg)',
                animation: animateIn
                  ? `cultivationLabelLine 650ms ease-out ${index * 80}ms both`
                  : undefined,
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                left: `${x / 10}%`,
                top: `${y / 8.5}%`,
                transform: `translate(${side === 'left' ? '-100%' : '0'},-50%)`,
                width: `calc(${forgingControlUnit} * 22)`,
                minWidth: 132,
                height: `calc(${forgingControlUnit} * 6.375)`,
                pointerEvents: 'auto',
              }}
            >
              <Box
                sx={{
                  width: '100%',
                  height: '100%',
                  animation: animateIn
                    ? `cultivationLabelReveal 500ms ease-out ${180 + index * 80}ms both`
                    : undefined,
                }}
              >
                {renderLabel(stat)}
              </Box>
            </Box>
          </Fragment>
        );
      })}
    </Box>
  );
}
