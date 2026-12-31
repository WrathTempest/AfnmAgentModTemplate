import { Box } from '@mui/material';
import Prando from 'prando';
import React, { ReactNode, useContext, useEffect, useState } from 'react';
import { VfxContext } from '../contexts/vfx/vfxContext';
import {
  createSunBeamSprite,
  createSunGlowSprite,
  createSunPulseSprite,
  type SunSprite,
} from './sunSprites';

const Sun: React.FC = () => {
  const vfxQuality = useContext(VfxContext).quality;
  const [rays, setRays] = useState<ReactNode[]>([]);
  const [glow, setGlow] = useState<SunSprite | null>(null);
  const [pulse, setPulse] = useState<SunSprite | null>(null);

  useEffect(() => {
    if (vfxQuality === 'off') return;

    const createRays = () => {
      const output: ReactNode[] = [];
      const rng = new Prando();

      for (let i = 0; i < 5; i++) {
        const animDur = rng.next(25, 45);
        const delay = rng.next(0, 50);
        const sprite = createSunBeamSprite(rng.next(5, 10), rng.next(50, 120));
        if (!sprite) continue;

        output.push(
          <Box
            key={`sunray-${i}`}
            component="img"
            src={sprite.src}
            alt=""
            aria-hidden="true"
            style={{
              animation: `sunbeamrotate ${animDur}s linear infinite, sunbeamfade ${animDur}s linear infinite`,
              animationDelay: `-${delay}s`,
              width: `${sprite.width}vw`,
              height: `${sprite.height}vw`,
              top: `${-5 - sprite.padding}vw`,
              right: `${-5 - sprite.padding}vw`,
              transformOrigin: `50% ${sprite.padding}vw`,
            }}
            sx={{
              position: 'absolute',
              pointerEvents: 'none',

              // Hardware acceleration properties
              transform: 'translateZ(0)',

              backfaceVisibility: 'hidden',
              willChange: 'transform, opacity',

              // CSS containment
              contain: 'paint',

              '@keyframes sunbeamfade': {
                '0%': {
                  opacity: 0.5,
                },
                '30%': {
                  opacity: 1,
                },
                '50%': {
                  opacity: 0.6,
                },
                '70%': {
                  opacity: 1,
                },
                '100%': {
                  opacity: 0.5,
                },
              },

              '@keyframes sunbeamrotate': {
                '0%': {
                  transform: `rotate3d(0,0,1,-0.1turn)`,
                },
                '100%': {
                  transform: `rotate3d(0,0,1,0.25turn)`,
                },
              },
            }}
          />,
        );
      }

      return output;
    };

    const handleResize = () => {
      setRays(createRays());
      setGlow(createSunGlowSprite());
      setPulse(vfxQuality === 'high' ? createSunPulseSprite(window.innerWidth) : null);
    };
    handleResize();

    window.addEventListener('resize', handleResize);

    // Cleanup function
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [vfxQuality]);

  if (vfxQuality === 'off') return null;

  return (
    <>
      {glow && (
        <Box
          component="img"
          src={glow.src}
          alt=""
          aria-hidden="true"
          sx={{
            position: 'fixed',
            width: '160vw',
            height: '160vw',
            top: '-120vw',
            right: '-70vw',
            pointerEvents: 'none',

            // Hardware acceleration properties
            transform: 'translateZ(0)',

            backfaceVisibility: 'hidden',

            // CSS containment
            contain: 'paint',
          }}
        />
      )}
      {vfxQuality === 'high' && pulse && (
        <Box
          component="img"
          src={pulse.src}
          alt=""
          aria-hidden="true"
          style={{
            width: `${pulse.width}vw`,
            height: `${pulse.height}vw`,
            top: `${-90 - pulse.padding}vw`,
            right: `${-50 - pulse.padding}vw`,
          }}
          sx={{
            position: 'fixed',
            pointerEvents: 'none',
            animation: 'sunPulse 10s linear infinite',

            // Hardware acceleration properties
            transform: 'translateZ(0)',

            backfaceVisibility: 'hidden',
            willChange: 'transform, opacity',

            // CSS containment
            contain: 'paint',

            '@keyframes sunPulse': {
              '0%': {
                transform: 'scale3d(0.8, 0.8, 1)',
                opacity: 1,
              },
              '50%': { opacity: 1 },
              '100%': {
                transform: 'scale3d(1.5,1.5,1)',
                opacity: 0,
              },
            },
          }}
        />
      )}
      {rays}
    </>
  );
};

const MemoSun = React.memo(Sun);
export default MemoSun;
