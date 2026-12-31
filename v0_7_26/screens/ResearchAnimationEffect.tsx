import { cssVariableStyle } from '../util/inlineStyles';
import React, { ReactNode, useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import Prando from 'prando';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { useRewardAnimationSpeed } from '../components/contexts/gameSettings/useRewardAnimationSpeed';
import { itemMap } from '../data/items/items';
import { t } from '../util/translation';

interface ResearchAnimationEffectProps {
  onComplete: () => void;
  itemName: string;
}

// Shared timing constants to keep everything in sync
const TIMING = {
  GATHERING_DURATION: 1.8,
  PULSE_DURATION: 0.4,
  REVEAL_DURATION: 1.5,
  PARTICLE_COUNT: 40,
  RING_COUNT: 3,
};

export const ResearchAnimationEffect: React.FC<ResearchAnimationEffectProps> = ({
  onComplete,
  itemName,
}) => {
  const playSfx = usePlaySfx();
  const animationSpeed = useRewardAnimationSpeed();
  const [phase, setPhase] = useState<'gathering' | 'pulse' | 'reveal'>('gathering');

  useEffect(() => {
    setTimeout(() => playSfx('Destiny'), 100 * animationSpeed);

    const timer1 = setTimeout(
      () => {
        setPhase('pulse');
        playSfx('BreakthroughLightning');
      },
      TIMING.GATHERING_DURATION * animationSpeed * 1000,
    );

    const timer2 = setTimeout(
      () => {
        setPhase('reveal');
        playSfx('TakeItem');
      },
      (TIMING.GATHERING_DURATION * animationSpeed + TIMING.PULSE_DURATION * animationSpeed) * 1000,
    );

    const timer3 = setTimeout(
      () => {
        onComplete();
      },
      (TIMING.GATHERING_DURATION * animationSpeed +
        TIMING.PULSE_DURATION * animationSpeed +
        TIMING.REVEAL_DURATION * animationSpeed) *
        1000,
    );

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  const createParticles = (): ReactNode[] => {
    const output: ReactNode[] = [];
    const rnd = new Prando('particles');

    for (let i = 0; i < TIMING.PARTICLE_COUNT; i++) {
      const angle = (i / TIMING.PARTICLE_COUNT) * 360 + rnd.next(-15, 15);
      const distance = rnd.next(300, 500);
      const size = rnd.nextInt(2, 6);
      const delay = rnd.next(0, 0.2);

      output.push(
        <Box
          key={`particle-${i}`}
          style={cssVariableStyle({
            transform: `translate(-50%, -50%) rotate(${angle}deg)`,
            '--afnm-researchanimationeffect-0-1': `translate(-50%, -50%) rotate(${angle}deg) translateX(-${distance}px) scale(0)`,
            '--afnm-researchanimationeffect-0-2': `translate(-50%, -50%) rotate(${angle}deg) translateX(-${distance * 0.9}px) scale(1)`,
            '--afnm-researchanimationeffect-0-3': `translate(-50%, -50%) rotate(${angle}deg) translateX(0px) scale(0.3)`,
            animation: `afnm-researchanimationeffect-0-animation-0 ${TIMING.GATHERING_DURATION * animationSpeed}s ease-in forwards`,
            animationDelay: `${delay * animationSpeed}s`,
            width: `${size}px`,
            height: `${size}px`,
          })}
          sx={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            backgroundColor: 'rgba(180, 140, 100, 0.8)',
            borderRadius: '50%',
            boxShadow: '0 0 8px rgba(180, 140, 100, 0.6)',

            '@keyframes afnm-researchanimationeffect-0-animation-0': {
              '0%': {
                transform: 'var(--afnm-researchanimationeffect-0-1)',
                opacity: 0,
                backgroundColor: 'rgba(150, 110, 70, 0.6)',
                filter: 'brightness(0.7)',
              },
              '10%': {
                transform: 'var(--afnm-researchanimationeffect-0-2)',
                opacity: 0.8,
                filter: 'brightness(1)',
              },
              '50%': {
                backgroundColor: 'rgba(220, 180, 120, 0.8)',
                filter: 'brightness(1.2)',
              },
              '100%': {
                transform: 'var(--afnm-researchanimationeffect-0-3)',
                opacity: 0,
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                filter: 'brightness(1.5)',
              },
            },
          }}
        />,
      );
    }

    return output;
  };

  const createRings = (): ReactNode[] => {
    const output: ReactNode[] = [];

    for (let i = 0; i < TIMING.RING_COUNT; i++) {
      const startSize = 800 + i * 200;
      const endSize = 100;
      const delay = i * 0.2;

      output.push(
        <Box
          key={`ring-${i}`}
          style={cssVariableStyle({
            animationDelay: `${delay * animationSpeed}s`,
            '--afnm-researchanimationeffect-1-1': `${startSize}px`,
            '--afnm-researchanimationeffect-1-2': `${startSize}px`,
            '--afnm-researchanimationeffect-1-3': `${endSize}px`,
            '--afnm-researchanimationeffect-1-4': `${endSize}px`,
            animation: `afnm-researchanimationeffect-1-animation-0 ${TIMING.GATHERING_DURATION * animationSpeed}s ease-out forwards`,
          })}
          sx={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            border: '3px solid rgba(218, 165, 32, 0.4)',
            borderRadius: '50%',
            transform: 'translate(-50%, -50%)',

            '@keyframes afnm-researchanimationeffect-1-animation-0': {
              '0%': {
                width: 'var(--afnm-researchanimationeffect-1-1)',
                height: 'var(--afnm-researchanimationeffect-1-2)',
                opacity: 0,
                borderColor: 'rgba(180, 130, 0, 0.2)',
              },
              '20%': {
                opacity: 0.6,
                borderColor: 'rgba(220, 180, 30, 0.5)',
              },
              '80%': {
                borderColor: 'rgba(255, 215, 0, 0.7)',
              },
              '100%': {
                width: 'var(--afnm-researchanimationeffect-1-3)',
                height: 'var(--afnm-researchanimationeffect-1-4)',
                opacity: 0,
                borderColor: 'rgba(255, 255, 255, 0.8)',
              },
            },
          }}
        />,
      );
    }

    return output;
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        width: '100vw',
        height: '100vh',
        top: 0,
        left: 0,
        zIndex: 99999,
        background: 'rgba(0, 0, 0, 0.85)',
        pointerEvents: 'none',
      }}
    >
      {/* Center container */}
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Box
          style={{
            animation:
              phase === 'pulse'
                ? `centerPulse ${TIMING.PULSE_DURATION * animationSpeed}s ease-out forwards`
                : undefined,
          }}
          sx={{
            width: '300px',
            height: '300px',
            position: 'relative',

            '@keyframes centerPulse': {
              '0%': { transform: 'scale(1)' },
              '50%': { transform: 'scale(1.4)' },
              '100%': { transform: 'scale(1)' },
            },
          }}
        >
          {/* Core glow */}
          <Box
            style={{
              animation:
                phase === 'pulse'
                  ? `coreFlash ${TIMING.PULSE_DURATION * animationSpeed}s ease-out forwards`
                  : 'coreGlow 2s ease-in-out infinite',
            }}
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              backgroundColor: 'rgba(255, 215, 0, 0.3)',
              borderRadius: '50%',
              filter: 'blur(30px)',

              '@keyframes coreGlow': {
                '0%, 100%': {
                  opacity: 0.3,
                  transform: 'scale(1)',
                  filter: 'blur(30px) brightness(1)',
                },
                '50%': {
                  opacity: 0.6,
                  transform: 'scale(1.2)',
                  filter: 'blur(30px) brightness(1.2)',
                },
              },

              '@keyframes coreFlash': {
                '0%': {
                  opacity: 0.6,
                  transform: 'scale(1)',
                  filter: 'blur(30px) brightness(1)',
                },
                '50%': {
                  opacity: 1,
                  transform: 'scale(2)',
                  filter: 'blur(30px) brightness(1.5)',
                },
                '100%': {
                  opacity: 0.6,
                  transform: 'scale(1.2)',
                  filter: 'blur(30px) brightness(1.2)',
                },
              },
            }}
          />

          {/* Research item with progress fill */}
          <Box
            style={{
              animation:
                phase === 'reveal'
                  ? `itemSpinAway ${TIMING.REVEAL_DURATION * animationSpeed}s ease-in forwards`
                  : `borderGlow ${TIMING.GATHERING_DURATION * animationSpeed}s ease-out forwards`,
            }}
            sx={{
              position: 'absolute',
              width: '120px',
              height: '120px',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              overflow: 'hidden',
              background: 'rgba(0, 0, 0, 0.6)',
              border: '3px solid rgba(160, 120, 0, 0.3)',

              '@keyframes borderGlow': {
                '0%': {
                  borderColor: 'rgba(160, 120, 0, 0.3)',
                  boxShadow: '0 0 15px rgba(160, 120, 0, 0.2)',
                },
                '100%': {
                  borderColor: 'rgba(255, 255, 255, 0.9)',
                  boxShadow: '0 0 60px rgba(255, 255, 255, 0.8)',
                },
              },

              '@keyframes itemSpinAway': {
                '0%': {
                  transform: 'translate(-50%, -50%) rotate(0deg) scale(1)',
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate(-50%, -50%) rotate(720deg) scale(0.2)',
                  opacity: 0,
                },
              },
            }}
          >
            {/* Bottom to top fill */}
            <Box
              style={{
                animation:
                  phase === 'gathering'
                    ? `fillUp ${TIMING.GATHERING_DURATION * animationSpeed}s ease-out forwards`
                    : undefined,
              }}
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                backgroundColor: 'rgba(255, 215, 0, 0.8)',
                borderRadius: '50%',
                transform: 'translateY(100%)',
                filter: 'brightness(0.7)',

                '@keyframes fillUp': {
                  '0%': {
                    transform: 'translateY(100%)',
                    backgroundColor: 'rgba(180, 130, 0, 0.6)',
                    filter: 'brightness(0.7)',
                  },
                  '50%': {
                    backgroundColor: 'rgba(220, 180, 30, 0.8)',
                    filter: 'brightness(1)',
                  },
                  '100%': {
                    transform: 'translateY(0%)',
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    filter: 'brightness(1.5)',
                  },
                },
              }}
            />

            {/* Item image */}
            {itemMap[itemName]?.icon && (
              <Box
                component="img"
                src={itemMap[itemName].icon}
                sx={{
                  width: '80px',
                  height: '80px',
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  objectFit: 'contain',
                  zIndex: 2,
                }}
                style={{
                  filter:
                    phase === 'pulse'
                      ? 'drop-shadow(0 0 30px rgba(255, 255, 255, 1)) brightness(1.5)'
                      : 'drop-shadow(0 0 10px rgba(255, 215, 0, 0.5))',
                }}
              />
            )}
          </Box>
        </Box>
      </Box>

      {/* Gathering phase effects */}
      {phase === 'gathering' && (
        <>
          {createParticles()}
          {createRings()}
        </>
      )}

      {/* Pulse phase shockwaves */}
      {phase === 'pulse' && (
        <>
          <Box
            style={{
              animation: `shockwave1 ${TIMING.PULSE_DURATION * animationSpeed}s ease-out forwards`,
            }}
            sx={{
              position: 'absolute',
              width: '100px',
              height: '100px',
              left: '50%',
              top: '50%',
              border: '6px solid rgba(255, 215, 0, 1)',
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',

              '@keyframes shockwave1': {
                '0%': {
                  transform: 'translate(-50%, -50%) scale(0)',
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate(-50%, -50%) scale(6)',
                  opacity: 0,
                },
              },
            }}
          />
          <Box
            style={{
              animation: `shockwave2 ${TIMING.PULSE_DURATION * animationSpeed * 1.2}s ease-out forwards`,
            }}
            sx={{
              position: 'absolute',
              width: '100px',
              height: '100px',
              left: '50%',
              top: '50%',
              border: '4px solid rgba(255, 255, 255, 0.8)',
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              animationDelay: `${0.1 * animationSpeed}s`,

              '@keyframes shockwave2': {
                '0%': {
                  transform: 'translate(-50%, -50%) scale(0)',
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate(-50%, -50%) scale(8)',
                  opacity: 0,
                },
              },
            }}
          />
        </>
      )}

      {/* Reveal phase shockwaves */}
      {phase === 'reveal' && (
        <>
          <Box
            style={{
              animation: `revealWave ${TIMING.REVEAL_DURATION * animationSpeed * 0.6}s ease-out forwards`,
            }}
            sx={{
              position: 'absolute',
              width: '200px',
              height: '200px',
              left: '50%',
              top: '50%',
              border: '4px solid rgba(255, 255, 255, 0.9)',
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',

              '@keyframes revealWave': {
                '0%': {
                  transform: 'translate(-50%, -50%) scale(0.5)',
                  opacity: 0,
                },
                '20%': {
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate(-50%, -50%) scale(3)',
                  opacity: 0,
                },
              },
            }}
          />
        </>
      )}

      {/* Success text */}
      {phase === 'reveal' && (
        <Box
          style={{
            animation: `textReveal ${TIMING.REVEAL_DURATION * animationSpeed * 0.8}s ease-out forwards`,
          }}
          sx={{
            position: 'absolute',
            width: '100%',
            top: '30%',
            animationDelay: `${0.2 * animationSpeed}s`,
            opacity: 0,

            '@keyframes textReveal': {
              '0%': {
                transform: 'translateY(-20px) scale(0.9)',
                opacity: 0,
              },
              '100%': {
                transform: 'translateY(0) scale(1)',
                opacity: 1,
              },
            },
          }}
        >
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '48px',
              fontWeight: 'bold',
              color: '#FFFFFF',
              textShadow: '0 0 30px rgba(255, 215, 0, 0.5)',
              filter: 'drop-shadow(0 0 10px rgba(218, 165, 32, 0.8))',
            }}
          >
            {t('Research Complete!')}
          </Typography>
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '24px',
              color: 'rgba(218, 165, 32, 0.9)',
              mt: 2,
              textShadow: '0 0 10px rgba(255, 215, 0, 0.3)',
            }}
          >
            {t('Knowledge of {itemName} deepens...', { itemName: itemName })}
          </Typography>
        </Box>
      )}
    </Box>
  );
};
