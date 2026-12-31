import { cssVariableStyle } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import Prando from 'prando';
import React, { ReactNode, useContext, useEffect, useState } from 'react';
import { VfxContext } from '../contexts/vfx/vfxContext';

const Dust: React.FC = () => {
  const vfxQuality = useContext(VfxContext).quality;
  const [particles, setParticles] = useState<ReactNode[]>([]);

  const getQualityCount = (): number => {
    switch (vfxQuality) {
      case 'off':
      case 'low':
        return 20;
      case 'medium':
        return 40;
      case 'high':
        return 60;
    }
  };

  useEffect(() => {
    const createParticles = () => {
      const rng = new Prando();
      const dustCount = getQualityCount();
      const output: ReactNode[] = [];

      for (let i = 0; i < dustCount; i++) {
        const w = window.innerWidth;
        const h = window.innerHeight;

        const x1 = rng.next(0, w);
        const x3 = rng.next(0, w);

        const y1 = rng.next(0, h);
        const y3 = rng.next(0, h);

        const d = rng.next(0.6, 1);
        const invd = 1 / d;

        const animDur = rng.next(15, 50) * invd;

        const col = rng.next(150, 255);

        output.push(
          <Box
            key={i}
            style={cssVariableStyle({
              background: `rgba(${col},${col},${col},${rng.next(0.2, 0.5)})`,
              animation: `afnm-dust-0-animation-0 ${animDur}s linear infinite`,
              animationDelay: `-${rng.next(5, 30)}s`,
              '--afnm-finish-dust-0-3': `translate3d(${x1}px, ${y1}px, 0) scale3d(${d}, ${d}, 1)`,
              '--afnm-finish-dust-0-4': `translate3d(${x3}px, ${y3}px, 0) scale3d(${d}, ${d}, 1)`,
            })}
            sx={{
              position: "absolute",
              width: '10px',
              height: '10px',
              borderRadius: '50%',

              // Hardware acceleration properties
              transform: 'translateZ(0)',

              backfaceVisibility: 'hidden',
              willChange: 'transform',

              // CSS containment
              contain: 'paint',

              '@keyframes afnm-dust-0-animation-0': {
                '0%': {
                  transform: 'var(--afnm-finish-dust-0-3)',
                  opacity: 0,
                },
                '20%, 50%, 80%': {
                  opacity: 1,
                },
                '40%, 70%': {
                  opacity: 0.3,
                },
                '100%': {
                  transform: 'var(--afnm-finish-dust-0-4)',
                  opacity: 0,
                },
              }
            }} />,
        );
      }

      return output;
    };

    setParticles(createParticles());

    // Create a resize handler to recreate particles when window dimensions change
    const handleResize = () => {
      setParticles(createParticles());
    };

    window.addEventListener('resize', handleResize);

    // Cleanup function
    return () => {
      window.removeEventListener('resize', handleResize);
      setParticles([]);
    };
  }, [vfxQuality]); // Re-run when quality changes

  if (vfxQuality === 'off') return null;

  return <>{particles}</>;
};

const MemoDust = React.memo(Dust);
export default MemoDust;
