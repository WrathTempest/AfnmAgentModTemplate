import { cssVariableStyle } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import Prando from 'prando';
import React, { useContext } from 'react';
import { useSelector } from 'react-redux';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import type { RootState } from '../../store';
import { BindPoint } from './bindPoint';

interface AnimatedPathProps {
  colour: string;
  source: BindPoint | 'custom';
  customSource?: DOMRect;
  target: BindPoint;
  getPosition: (bindPoint: BindPoint) => DOMRect | undefined;
}

const AnimatedPath: React.FC<AnimatedPathProps> = ({
  colour,
  source,
  customSource,
  target,
  getPosition,
}) => {
  const step = useSelector((state: RootState) => state.crafting.progressState?.step ?? 0);

  const vfxQuality = useContext(VfxContext).quality;

  if (vfxQuality === 'low') {
    return;
  }

  const rng = new Prando(colour + step);
  const createProjectilePath = (source: DOMRect, target: DOMRect): string => {
    const sx = source.left + source.width / 2;
    const sy = source.top + source.height / 2;

    const tx = target.left + target.width / 2;
    const ty = target.top + target.height / 2;

    return `m${sx},${sy} C${sx},${sy} ${(sx + tx) * 0.5 + rng.next(-200, 200)},${
      (sy + ty) * 0.5 + rng.next(-200, 200)
    } ${tx},${ty}`;
  };

  const createAttackPath = () => {
    if (!source || !target) {
      return null;
    }

    const pathLength = 0.5;

    const sourceRect = source === 'custom' ? customSource! : getPosition(source);
    const targetRect = getPosition(target);
    if (!sourceRect || !targetRect) {
      return null;
    }
    const path = createProjectilePath(sourceRect, targetRect);

    return (
      <Box
        sx={{
          position: 'fixed',
          width: '100%',
          height: '100%',
          top: 0,
          left: 0,
          opacity: 0,
          animation: `attackPath 500ms linear infinite`,
          zIndex: 9999999,
          pointerEvents: 'none',
          '@keyframes attackPath': {
            '0%': {
              strokeDashoffset: 0,
              strokeWidth: '5px',
              opacity: 0,
            },
            '100%': {
              strokeDashoffset: 'var(--afnm-ring-animatedpath-0-0)',
              opacity: 0.6,
              strokeWidth: '45px',
            },
          },
        }}
        style={cssVariableStyle({
          '--afnm-ring-animatedpath-0-0': -1 - pathLength,
        })}
      >
        <svg width="100%" height="100%">
          <path
            fill="transparent"
            stroke={colour}
            pathLength="1"
            strokeDasharray={`${pathLength} 100`}
            d={path}
          />
        </svg>
      </Box>
    );
  };

  return createAttackPath();
};

export default React.memo(AnimatedPath);
