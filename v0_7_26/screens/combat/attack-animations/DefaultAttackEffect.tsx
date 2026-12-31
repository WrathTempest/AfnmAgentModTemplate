import { cssVariableStyle } from '../../../util/inlineStyles';
import { Box } from '@mui/material';
import React from 'react';

interface DefaultAttackEffectProps {
  source: DOMRect;
  target: DOMRect;
  color: string;
  createProjectilePath: (source: DOMRect, target: DOMRect) => string;
  getSafeDuration: (baseDuration: number) => number;
}

const DefaultAttackEffect: React.FC<DefaultAttackEffectProps> = ({
  source,
  target,
  color,
  createProjectilePath,
  getSafeDuration,
}) => {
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
        [`@keyframes attackPath`]: {
          '0%': {
            strokeDashoffset: 0,
            strokeWidth: '3px',
            opacity: 0,
          },
          '100%': {
            strokeDashoffset: 'var(--afnm-defaultattackeffect-0-0)',
            opacity: 0.6,
            strokeWidth: '25px',
          },
        },
      }}
      style={cssVariableStyle({
        '--afnm-defaultattackeffect-0-0': -1 - 0.25,
        animation: `attackPath ${getSafeDuration(200)}ms linear`,
      })}
    >
      <svg width="100%" height="100%">
        <path
          fill="transparent"
          stroke={color}
          pathLength="1"
          strokeDasharray={`${0.25} 100`}
          d={createProjectilePath(source, target)}
        />
      </svg>
    </Box>
  );
};

export default React.memo(DefaultAttackEffect);
