import { cssVariableStyle, inlineDimension } from '../../util/inlineStyles';
import React from 'react';
import { Box, SxProps } from '@mui/material';

interface ArcSegmentProps {
  startAngle: number;
  endAngle: number;
  innerRadius: number;
  outerRadius: number;
  color: string;
  onClick?: () => void;
  sx?: SxProps;
  disabled?: boolean;
  selected?: boolean;
}

/**
 * Renders a segment of an arc/ring
 */
const ArcSegment: React.FC<ArcSegmentProps> = ({
  startAngle,
  endAngle,
  innerRadius,
  outerRadius,
  color,
  onClick,
  sx = {},
  disabled = false,
  selected = false,
}) => {
  // Normalize angles to radians and ensure startAngle < endAngle
  const start = (startAngle * Math.PI) / 180;
  const end = (endAngle * Math.PI) / 180;

  // Calculate SVG path parameters
  const size = outerRadius * 2;
  const center = outerRadius;

  // Calculate points for the arc path
  const makeArcPath = (radius: number, startAngle: number, endAngle: number) => {
    const startX = center + radius * Math.cos(startAngle);
    const startY = center + radius * Math.sin(startAngle);
    const endX = center + radius * Math.cos(endAngle);
    const endY = center + radius * Math.sin(endAngle);

    // Determine if the arc is more than 180 degrees (π radians)
    const largeArcFlag = endAngle - startAngle <= Math.PI ? 0 : 1;

    return `M ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY}`;
  };

  // Create the complete path
  const outerArc = makeArcPath(outerRadius, start, end);
  const innerArc = makeArcPath(innerRadius, end, start);
  const path = `${outerArc} L ${center + innerRadius * Math.cos(end)} ${center + innerRadius * Math.sin(end)} ${innerArc} Z`;

  return (
    <Box
      component="svg"

      onClick={disabled ? undefined : onClick}
      sx={{
        transition: 'all 0.2s ease',
        '&:hover': {
          transform: 'var(--afnm-arcsegment-0-2)',
        },
        ...sx,
      }}
      style={cssVariableStyle({
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        '--afnm-arcsegment-0-2': disabled ? 'none' : 'scale(1.05)',
        width: inlineDimension(size),
        height: inlineDimension(size),
      })}
    >
      <path
        d={path}
        fill={color}
        stroke={selected ? 'white' : 'black'}
        strokeWidth={selected ? 3 : 1}
        opacity={disabled ? 0.5 : 0.8}
      />
    </Box>
  );
};

export default ArcSegment;
