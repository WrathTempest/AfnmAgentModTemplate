import { inlineKeyframeAnimation } from '../../util/inlineKeyframeAnimation';
import { cssVariableStyle } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import Prando from 'prando';
import React, { ReactNode, useContext, useEffect, useState } from 'react';
import { VfxContext } from '../contexts/vfx/vfxContext';
import { createBlurredGradientSprite, createSnowFlurrySprite } from './effectSprites';

const SnowFall: React.FC = () => {
  const vfxQuality = useContext(VfxContext).quality;
  const [snowflakes, setSnowflakes] = useState<ReactNode[]>([]);

  const getSnowflakeCount = (): number => {
    switch (vfxQuality) {
      case 'off':
      case 'low':
        return 50;
      case 'medium':
        return 100;
      case 'high':
        return 200;
    }
  };

  useEffect(() => {
    if (vfxQuality === 'off') return;

    const createSnowflakes = () => {
      const rng = new Prando();
      const flakeCount = getSnowflakeCount();
      const output: ReactNode[] = [];

      const w = window.innerWidth;
      const h = window.innerHeight;

      for (let i = 0; i < flakeCount; i++) {
        // Snowflake properties with natural variations
        const size = rng.next(2, 8); // Size variation
        const opacity = rng.next(0.3, 0.9); // Some snowflakes more transparent than others
        const initialX = rng.next(0, w);
        const initialY = rng.next(-100, -10); // Start above the viewport

        // Animation properties
        const fallDuration = rng.next(10, 25) * (size < 4 ? 0.7 : 1); // Smaller flakes fall slower
        const delayTime = rng.next(0, fallDuration);

        // Create snowflake drift pattern (side to side movement)
        const driftAmount = rng.next(20, 120) * (size < 4 ? 2 : 1); // Smaller flakes drift more
        const driftPoints = rng.next(2, 5); // How many drift points in animation

        // Generate keyframes for the drift animation
        const driftKeyframes: Record<string, Record<string, string>> = {
          '0%': {
            transform: `translate3d(0px, 0px, 0) rotate(0deg)`,
          },
          '100%': {
            transform: `translate3d(${rng.next(-driftAmount / 2, driftAmount / 2)}px, ${h + 100}px, 0) rotate(${rng.next(180, 360)}deg)`,
          },
        };

        // Add intermediate drift points
        for (let j = 1; j < driftPoints; j++) {
          const percent = Math.round((j / driftPoints) * 100);
          driftKeyframes[`${percent}%`] = {
            transform: `translate3d(${rng.next(-driftAmount, driftAmount)}px, ${(h + 100) * (percent / 100)}px, 0) rotate(${rng.next(0, 180)}deg)`,
          };
        }

        // Create snowflake style

        // Add the custom drift animation for this snowflake

        output.push(
          <Box
            key={`snow-${i}`}
            sx={{
              position: 'absolute',
              backgroundColor: 'white',
              borderRadius: '50%',
              // Hardware acceleration
              transform: 'translateZ(0)',
              backfaceVisibility: 'hidden',
              willChange: 'transform',
              // CSS containment
              contain: 'paint',
            }}
            style={{
              left: `${initialX}px`,
              top: `${initialY}px`,
              width: `${size}px`,
              height: `${size}px`,
              opacity: opacity,
              boxShadow: `0 0 ${size / 2}px ${size / 4}px rgba(255, 255, 255, ${opacity * 0.7})`,
            }}
            ref={inlineKeyframeAnimation(driftKeyframes, {
              duration: fallDuration * 1000,
              delay: -delayTime * 1000,
              iterations: Infinity,
            })}
          />,
        );
      }

      // Add a light snow accumulation effect at the bottom of the screen

      // Add some larger "flurry" elements for medium and high quality
      if (vfxQuality !== 'low') {
        const flurryCount = vfxQuality === 'medium' ? 3 : 5;

        for (let i = 0; i < flurryCount; i++) {
          const initialX = rng.next(0, w);
          const initialY = rng.next(-200, -50);
          const size = rng.next(80, 150);
          const opacity = rng.next(0.1, 0.2);

          const fallDuration = rng.next(15, 30);
          const delayTime = rng.next(0, fallDuration);

          const sprite = createSnowFlurrySprite(size);

          output.push(
            <Box
              key={`flurry-${i}`}
              component="img"
              src={sprite?.src}
              alt=""
              aria-hidden="true"
              sx={{
                position: 'absolute',

                // Hardware acceleration
                transform: 'translateZ(0)',
                backfaceVisibility: 'hidden',
                willChange: 'transform',
                // CSS containment
                contain: 'paint',
                '@keyframes afnm-snow-1-animation-0': {
                  '0%': {
                    transform: 'translate3d(0px, 0px, 0)',
                  },
                  '50%': {
                    transform: 'var(--afnm-finish-snow-1-7)',
                  },
                  '100%': {
                    transform: 'var(--afnm-finish-snow-1-8)',
                  },
                },
              }}
              style={cssVariableStyle({
                display: sprite ? undefined : 'none',
                left: `${initialX - (sprite?.padding ?? 0)}px`,
                top: `${initialY - (sprite?.padding ?? 0)}px`,
                width: `${sprite?.width ?? 0}px`,
                height: `${sprite?.height ?? 0}px`,
                opacity: opacity,
                animation: `afnm-snow-1-animation-0 ${fallDuration}s linear infinite`,
                animationDelay: `-${delayTime}s`,
                '--afnm-finish-snow-1-7': `translate3d(${rng.next(-100, 100)}px, ${(h + 200) * 0.5}px, 0)`,
                '--afnm-finish-snow-1-8': `translate3d(${rng.next(-200, 200)}px, ${h + 200}px, 0)`,
              })}
            />,
          );
        }
      }

      // Create a cold fog effect near the bottom (only in medium/high)
      if (vfxQuality !== 'low') {
        const fog = createBlurredGradientSprite(w, 200, 40, [
          { offset: 0, color: 'rgba(210,230,255,0)' },
          { offset: 0.7, color: 'rgba(210,230,255,0.1)' },
          { offset: 1, color: 'rgba(210,230,255,0.2)' },
        ]);
        output.push(
          <Box
            key="snow-fog"
            component="img"
            src={fog?.src}
            alt=""
            aria-hidden="true"
            style={{
              display: fog ? undefined : 'none',
              left: -(fog?.padding ?? 0),
              bottom: -(fog?.padding ?? 0),
              width: fog?.width ?? 0,
              height: fog?.height ?? 0,
            }}
            sx={{
              position: 'absolute',
              opacity: 0.4,
              // Hardware acceleration
              transform: 'translateZ(0)',
              backfaceVisibility: 'hidden',
              // CSS containment
              contain: 'paint',
            }}
          />,
        );
      }

      // Add snow accumulation last so it's on top
      const accumulation = createBlurredGradientSprite(w, 40, 5, [
        { offset: 0, color: 'rgba(255,255,255,0)' },
        { offset: 0.4, color: 'rgba(255,255,255,0.2)' },
        { offset: 1, color: 'rgba(255,255,255,0.4)' },
      ]);
      output.push(
        <Box
          key="snow-accumulation"
          component="img"
          src={accumulation?.src}
          alt=""
          aria-hidden="true"
          style={{
            display: accumulation ? undefined : 'none',
            left: -(accumulation?.padding ?? 0),
            bottom: -(accumulation?.padding ?? 0),
            width: accumulation?.width ?? 0,
            height: accumulation?.height ?? 0,
          }}
          sx={{
            position: 'absolute',
            // Hardware acceleration
            transform: 'translateZ(0)',
            backfaceVisibility: 'hidden',
            // CSS containment
            contain: 'paint',
          }}
        />,
      );

      return output;
    };

    setSnowflakes(createSnowflakes());

    // Create a resize handler
    const handleResize = () => {
      setSnowflakes(createSnowflakes());
    };

    window.addEventListener('resize', handleResize);

    // Cleanup function
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [vfxQuality]); // Re-run when quality changes

  if (vfxQuality === 'off') return null;

  return <>{snowflakes}</>;
};

const MemoSnowFall = React.memo(SnowFall);
export default MemoSnowFall;
