import { cssVariableStyle } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import Prando from 'prando';
import React, { ReactNode, useContext, useEffect, useState } from 'react';
import { VfxContext } from '../contexts/vfx/vfxContext';

const Fireflies: React.FC = () => {
  const vfxQuality = useContext(VfxContext).quality;
  const [fireflies, setFireflies] = useState<ReactNode[]>([]);

  const getQualityCount = (): number => {
    switch (vfxQuality) {
      case 'off':
      case 'low':
        return 15;
      case 'medium':
        return 30;
      case 'high':
        return 50;
    }
  };

  useEffect(() => {
    const createFireflies = () => {
      const rng = new Prando();
      const fireflyCount = getQualityCount();
      const output: ReactNode[] = [];

      for (let i = 0; i < fireflyCount; i++) {
        const w = window.innerWidth;
        const h = window.innerHeight;

        // Create a more organic, wandering path using bezier curves
        const x1 = rng.next(0, w);
        const y1 = rng.next(0, h);

        // Control points for the path
        const cp1x = x1 + rng.next(-200, 200);
        const cp1y = y1 + rng.next(-200, 200);
        const cp2x = x1 + rng.next(-200, 200);
        const cp2y = y1 + rng.next(-200, 200);

        // Endpoint
        const x2 = x1 + rng.next(-300, 300);
        const y2 = y1 + rng.next(-300, 300);

        // Additional points for more complex path
        const cp3x = x2 + rng.next(-200, 200);
        const cp3y = y2 + rng.next(-200, 200);
        const cp4x = x2 + rng.next(-200, 200);
        const cp4y = y2 + rng.next(-200, 200);

        const x3 = x2 + rng.next(-300, 300);
        const y3 = y2 + rng.next(-300, 300);

        // Size varies slightly between fireflies
        const size = rng.next(3, 6);

        // Colors in yellowish/greenish tones
        const hue = rng.next(50, 70); // Yellow to lime-green range
        const brightness = rng.next(70, 95);

        // Animation duration - slower for more natural movement
        const animDur = rng.next(8, 15);

        // Create the path for the firefly to follow
        const path = `M${x1},${y1} C${cp1x},${cp1y} ${cp2x},${cp2y} ${x2},${y2} C${cp3x},${cp3y} ${cp4x},${cp4y} ${x3},${y3}`;

        // Movement animation

        // Glowing/pulsing animation

        output.push(
          <Box
            key={i}
            style={cssVariableStyle({
              width: `${size}px`,
              background: `hsla(${hue}, 100%, ${brightness}%, 1)`,
              boxShadow: `0 0 ${size * 2}px ${size}px hsla(${hue}, 100%, ${brightness}%, 0.8)`,
              offsetPath: `path("${path}")`,
              animation:
                `afnm-fireflies-0-animation-0 ${animDur}s ease-in-out infinite alternate, fireflyGlow${i} ${rng.next(1, 3)}s ease-in-out infinite alternate`.replaceAll(
                  `@keyframes fireflyGlow${i}`.slice(11),
                  'afnm-fireflies-0-animation-1',
                ),
              animationDelay: `-${rng.next(0, animDur)}s`,
              '--afnm-finish-fireflies-0-1': `${size}px`,
              '--afnm-finish-fireflies-0-7': `0 0 ${size * 2}px ${size / 2}px hsla(${hue}, 100%, ${brightness}%, 0.4)`,
              '--afnm-finish-fireflies-0-8': rng.next(0.6, 0.9),
              '--afnm-finish-fireflies-0-9': `0 0 ${size * 3}px ${size}px hsla(${hue}, 100%, ${brightness}%, 0.8)`,
              '--afnm-finish-fireflies-0-10': `0 0 ${size * 2}px ${size / 2}px hsla(${hue}, 100%, ${brightness}%, 0.4)`,
            })}
            sx={{
              position: "absolute",
              height: 'var(--afnm-finish-fireflies-0-1)',
              borderRadius: '50%',
              opacity: 0,

              // Hardware acceleration properties
              transform: 'translateZ(0)',

              backfaceVisibility: 'hidden',
              willChange: 'opacity, transform',

              // CSS containment
              contain: 'paint',

              '@keyframes afnm-fireflies-0-animation-0': {
                '0%': {
                  offsetDistance: '0%',
                },
                '100%': {
                  offsetDistance: '100%',
                },
              },

              '@keyframes afnm-fireflies-0-animation-1': {
                '0%': {
                  opacity: 0.1,
                  boxShadow: 'var(--afnm-finish-fireflies-0-7)',
                },
                '50%': {
                  opacity: 'var(--afnm-finish-fireflies-0-8)',
                  boxShadow: 'var(--afnm-finish-fireflies-0-9)',
                },
                '100%': {
                  opacity: 0.2,
                  boxShadow: 'var(--afnm-finish-fireflies-0-10)',
                },
              }
            }} />,
        );
      }

      return output;
    };

    setFireflies(createFireflies());

    // Create a resize handler to recreate fireflies when window dimensions change
    const handleResize = () => {
      setFireflies(createFireflies());
    };

    window.addEventListener('resize', handleResize);

    // Cleanup function
    return () => {
      window.removeEventListener('resize', handleResize);
      setFireflies([]);
    };
  }, [vfxQuality]); // Re-run when quality changes

  if (vfxQuality === 'off') return null;

  return <>{fireflies}</>;
};

const MemoFireflies = React.memo(Fireflies);
export default MemoFireflies;
