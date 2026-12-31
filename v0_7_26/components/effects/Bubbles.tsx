import { cssVariableStyle } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import Prando from 'prando';
import React, { ReactNode, useContext, useEffect, useState } from 'react';
import { VfxContext } from '../contexts/vfx/vfxContext';

const Bubbles: React.FC = () => {
  const vfxQuality = useContext(VfxContext).quality;
  const [bubbles, setBubbles] = useState<ReactNode[]>([]);

  const getQualityCount = (): number => {
    switch (vfxQuality) {
      case 'off':
      case 'low':
        return 10;
      case 'medium':
        return 15;
      case 'high':
        return 20;
    }
  };

  useEffect(() => {
    const createBubbles = () => {
      const rng = new Prando();
      const bubbleCount = getQualityCount();
      const output: ReactNode[] = [];

      for (let i = 0; i < bubbleCount; i++) {
        const w = window.innerWidth;
        const h = window.innerHeight;

        const sw = rng.next(10, w - 10);
        const ew = rng.next(-50, 50) + sw;
        const sh = h + 50;
        const eh = -50;

        const animDur = rng.next(0.7, 1.2);

        const size = rng.next(30, 60);

        output.push(
          <Box
            key={i}
            style={cssVariableStyle({
              width: `${size}px`,
              height: `${size}px`,
              animation: `afnm-bubbles-0-animation-0 ${animDur}s linear infinite`,
              animationDelay: `-${rng.next(5, 30)}s`,
              '--afnm-finish-bubbles-0-4': `translate3d(${sw}px, ${sh}px, 0) scale3d(0.8, 0.8, 1)`,
              '--afnm-finish-bubbles-0-5': `translate3d(${ew}px, ${eh}px, 0) scale3d(1, 1, 1)`,
            })}
            sx={{
              position: 'absolute',
              borderRadius: '50%',
              border: '2px solid white',
              backgroundImage: 'radial-gradient(transparent 30%, white)',
              opacity: 0.2,

              // Hardware acceleration properties
              transform: 'translateZ(0)',

              backfaceVisibility: 'hidden',
              willChange: 'transform',

              // CSS containment
              contain: 'paint',

              '@keyframes afnm-bubbles-0-animation-0': {
                '0%': {
                  transform: 'var(--afnm-finish-bubbles-0-4)',
                },
                '100%': {
                  transform: 'var(--afnm-finish-bubbles-0-5)',
                },
              },
            }}
          />,
        );
      }

      return output;
    };

    setBubbles(createBubbles());

    // Create a resize handler to recreate bubbles when window dimensions change
    const handleResize = () => {
      setBubbles(createBubbles());
    };

    window.addEventListener('resize', handleResize);

    // Cleanup function
    return () => {
      window.removeEventListener('resize', handleResize);
      setBubbles([]);
    };
  }, [vfxQuality]); // Re-run when quality changes

  if (vfxQuality === 'off') return null;

  return <>{bubbles}</>;
};

const MemoBubbles = React.memo(Bubbles);
export default MemoBubbles;
