import { cssVariableStyle } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import Prando from 'prando';
import React, { ReactNode, useContext } from 'react';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';

const BackgroundMotes: React.FC = () => {
  const vfxQuality = useContext(VfxContext).quality;

  if (vfxQuality !== 'high') {
    return null;
  }

  const createBubbles = (): ReactNode[] => {
    const output: ReactNode[] = [];

    const rnd = new Prando('bubbles');
    for (let i = 0; i < 15; i++) {
      const size = rnd.nextInt(50, 80);
      const angle = rnd.next(0, 360);
      const radians = angle * (Math.PI / 180);
      const x = Math.cos(radians) * 50 + 50;
      const y = Math.sin(radians) * 50 + 50;

      const scale = rnd.next(1, 2);

      output.push(
        <Box
          key={'bubble' + i}
          style={cssVariableStyle({
            animation: `afnm-memobubbles-0-animation-0 ${rnd.next(4, 6)}s linear infinite`,
            animationDelay: `-${rnd.next(0, 6)}s`,
            '--afnm-finish-memobubbles-0-2': `translate3d(${x}cqh, ${y}cqh, 0) scale3d(${scale},${scale},0)`,
            width: size + 'px',
            height: size + 'px',
          })}
          sx={{
            position: 'absolute',
            background: 'rgba(0,0,0,1)',
            border: '1px solid black',
            borderRadius: '50%',
            transform: 'translate3d(50cqh,50cqh, 0)',
            filter: 'blur(40px)',

            '@keyframes afnm-memobubbles-0-animation-0': {
              '0%': {
                transform: 'translate3d(50cqh,50cqh,0)',
                opacity: 0,
              },
              '20%,60%': {
                opacity: 1,
              },
              '100%': {
                opacity: 0,
                transform: 'var(--afnm-finish-memobubbles-0-2)',
              },
            },
          }}
        />,
      );
    }

    return output;
  };

  return createBubbles();
};
export const MemoBubbles = React.memo(BackgroundMotes);
