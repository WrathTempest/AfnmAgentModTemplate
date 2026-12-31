import { cssVariableStyle } from '../../util/inlineStyles';
import React, { ReactNode, useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import Prando from 'prando';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useRewardAnimationSpeed } from '../../components/contexts/gameSettings/useRewardAnimationSpeed';
import { itemMap } from '../../data/items/items';
import { Item } from '../../types/item';
import { Translatable } from '../../types/translatable';
import { t } from '../../util/translation';

interface ReforgeAnimationEffectProps {
  onComplete: () => void;
  materials: Item[];
  resultItem: Item;
  /** Overrides the large "Reforge Complete!" headline. Defaults to the reforge headline. */
  completeText?: string;
  /** Overrides the "Reforged into {name}" subline. Receives the result item's display name. */
  resultText?: (resultItemName: Translatable) => string;
}

// Shared timing constants to keep everything in sync
const TIMING = {
  GATHERING_DURATION: 2.2,
  FUSION_DURATION: 0.7,
  REVEAL_DURATION: 1.6,
  PARTICLE_COUNT: 60,
  RING_COUNT: 5,
};

export const ReforgeAnimationEffect: React.FC<ReforgeAnimationEffectProps> = ({
  onComplete,
  materials,
  resultItem,
  completeText,
  resultText,
}) => {
  const playSfx = usePlaySfx();
  const animationSpeed = useRewardAnimationSpeed();
  const [phase, setPhase] = useState<'gathering' | 'fusion' | 'reveal'>('gathering');

  useEffect(() => {
    setTimeout(() => playSfx('Destiny'), 100 * animationSpeed);

    const timer1 = setTimeout(
      () => {
        setPhase('fusion');
        playSfx('BreakthroughLightning');
      },
      TIMING.GATHERING_DURATION * animationSpeed * 1000,
    );

    const timer2 = setTimeout(
      () => {
        setPhase('reveal');
        playSfx('TakeItem');
      },
      (TIMING.GATHERING_DURATION * animationSpeed + TIMING.FUSION_DURATION * animationSpeed) * 1000,
    );

    const timer3 = setTimeout(
      () => {
        onComplete();
      },
      (TIMING.GATHERING_DURATION * animationSpeed +
        TIMING.FUSION_DURATION * animationSpeed +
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
    const rnd = new Prando('reforge-particles');

    for (let i = 0; i < TIMING.PARTICLE_COUNT; i++) {
      const angle = (i / TIMING.PARTICLE_COUNT) * 360 + rnd.next(-20, 20);
      const distance = rnd.next(400, 650);
      const size = rnd.nextInt(2, 8);
      const delay = rnd.next(0, 0.4);

      output.push(
        <Box
          key={`particle-${i}`}
          style={cssVariableStyle({
            transform: `translate(-50%, -50%) rotate(${angle}deg)`,
            '--afnm-reforgeanimationeffect-0-1': `translate(-50%, -50%) rotate(${angle}deg) translateX(-${distance}px) scale(0)`,
            '--afnm-reforgeanimationeffect-0-2': `translate(-50%, -50%) rotate(${angle}deg) translateX(-${distance * 0.9}px) scale(1)`,
            '--afnm-reforgeanimationeffect-0-3': `translate(-50%, -50%) rotate(${angle}deg) translateX(0px) scale(0.3)`,
            animation: `afnm-reforgeanimationeffect-0-animation-0 ${TIMING.GATHERING_DURATION * animationSpeed}s ease-in forwards`,
            animationDelay: `${delay * animationSpeed}s`,
            width: `${size}px`,
            height: `${size}px`,
          })}
          sx={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            backgroundColor: 'rgba(205, 127, 50, 0.85)',
            borderRadius: '50%',
            boxShadow: '0 0 10px rgba(205, 127, 50, 0.7)',

            '@keyframes afnm-reforgeanimationeffect-0-animation-0': {
              '0%': {
                transform: 'var(--afnm-reforgeanimationeffect-0-1)',
                opacity: 0,
                backgroundColor: 'rgba(139, 90, 43, 0.6)',
                filter: 'brightness(0.6)',
              },
              '10%': {
                transform: 'var(--afnm-reforgeanimationeffect-0-2)',
                opacity: 0.95,
                filter: 'brightness(1.1)',
              },
              '50%': {
                backgroundColor: 'rgba(218, 145, 70, 0.95)',
                filter: 'brightness(1.4)',
              },
              '100%': {
                transform: 'var(--afnm-reforgeanimationeffect-0-3)',
                opacity: 0,
                backgroundColor: 'rgba(184, 134, 11, 1)',
                filter: 'brightness(2)',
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
      const startSize = 950 + i * 280;
      const endSize = 110;
      const delay = i * 0.13;

      output.push(
        <Box
          key={`ring-${i}`}
          style={cssVariableStyle({
            animationDelay: `${delay * animationSpeed}s`,
            '--afnm-reforgeanimationeffect-1-1': `${startSize}px`,
            '--afnm-reforgeanimationeffect-1-2': `${startSize}px`,
            '--afnm-reforgeanimationeffect-1-3': `${endSize}px`,
            '--afnm-reforgeanimationeffect-1-4': `${endSize}px`,
            animation: `afnm-reforgeanimationeffect-1-animation-0 ${TIMING.GATHERING_DURATION * animationSpeed}s ease-out forwards`,
          })}
          sx={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            border: '5px solid rgba(205, 127, 50, 0.55)',
            borderRadius: '50%',
            transform: 'translate(-50%, -50%)',

            '@keyframes afnm-reforgeanimationeffect-1-animation-0': {
              '0%': {
                width: 'var(--afnm-reforgeanimationeffect-1-1)',
                height: 'var(--afnm-reforgeanimationeffect-1-2)',
                opacity: 0,
                borderColor: 'rgba(139, 90, 43, 0.35)',
              },
              '20%': {
                opacity: 0.75,
                borderColor: 'rgba(205, 127, 50, 0.65)',
              },
              '80%': {
                borderColor: 'rgba(218, 165, 32, 0.85)',
              },
              '100%': {
                width: 'var(--afnm-reforgeanimationeffect-1-3)',
                height: 'var(--afnm-reforgeanimationeffect-1-4)',
                opacity: 0,
                borderColor: 'rgba(184, 134, 11, 0.95)',
              },
            },
          }}
        />,
      );
    }

    return output;
  };

  const createMaterialSpirals = (): ReactNode[] => {
    const output: ReactNode[] = [];
    const materialCount = materials.length;

    materials.forEach((material, index) => {
      const angleOffset = (index / materialCount) * 360;
      const startDistance = 480;

      output.push(
        <Box
          key={`material-${index}`}
          style={cssVariableStyle({
            transform: `translate(-50%, -50%) rotate(${angleOffset}deg) translateX(-${startDistance}px)`,
            '--afnm-reforgeanimationeffect-2-1': `translate(-50%, -50%) rotate(${angleOffset}deg) translateX(-${startDistance}px) scale(1)`,
            '--afnm-reforgeanimationeffect-2-2': `translate(-50%, -50%) rotate(${angleOffset}deg) translateX(-${startDistance}px) scale(1)`,
            '--afnm-reforgeanimationeffect-2-3': `translate(-50%, -50%) rotate(${angleOffset - 120}deg) translateX(-60px) scale(0.55)`,
            '--afnm-reforgeanimationeffect-2-4': `translate(-50%, -50%) rotate(${angleOffset - 240}deg) translateX(0px) scale(0.08)`,
            animation: `afnm-reforgeanimationeffect-2-animation-0 ${TIMING.GATHERING_DURATION * animationSpeed}s ease-in forwards`,
            animationDelay: `${index * 0.1 * animationSpeed}s`,
          })}
          sx={{
            position: 'absolute',
            width: '85px',
            height: '85px',
            left: '50%',
            top: '50%',

            '@keyframes afnm-reforgeanimationeffect-2-animation-0': {
              '0%': {
                transform: 'var(--afnm-reforgeanimationeffect-2-1)',
                opacity: 0,
              },
              '15%': {
                opacity: 1,
                transform: 'var(--afnm-reforgeanimationeffect-2-2)',
              },
              '70%': {
                opacity: 1,
                transform: 'var(--afnm-reforgeanimationeffect-2-3)',
              },
              '100%': {
                transform: 'var(--afnm-reforgeanimationeffect-2-4)',
                opacity: 0,
                filter: 'brightness(2.8)',
              },
            },
          }}
        >
          {itemMap[material.name]?.icon && (
            <Box
              component="img"
              src={itemMap[material.name].icon}
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                filter: 'drop-shadow(0 0 18px rgba(205, 127, 50, 0.9))',
              }}
            />
          )}
        </Box>,
      );
    });

    return output;
  };

  const createBurstParticles = (): ReactNode[] => {
    const output: ReactNode[] = [];
    const burstCount = 35;
    const rnd = new Prando('burst-particles');

    for (let i = 0; i < burstCount; i++) {
      const angle = (i / burstCount) * 360 + rnd.next(-12, 12);
      const distance = rnd.next(180, 380);
      const size = rnd.nextInt(3, 9);
      const delay = rnd.next(0, 0.18);

      output.push(
        <Box
          key={`burst-${i}`}
          style={cssVariableStyle({
            '--afnm-reforgeanimationeffect-4-0': `translate(-50%, -50%) rotate(${angle}deg) translateX(0px) scale(0)`,
            '--afnm-reforgeanimationeffect-4-1': `translate(-50%, -50%) rotate(${angle}deg) translateX(${distance * 0.6}px) scale(1.3)`,
            '--afnm-reforgeanimationeffect-4-2': `translate(-50%, -50%) rotate(${angle}deg) translateX(${distance}px) scale(0)`,
            animation: `afnm-reforgeanimationeffect-4-animation-0 ${TIMING.REVEAL_DURATION * animationSpeed * 0.65}s ease-out forwards`,
            animationDelay: `${delay * animationSpeed}s`,
            width: `${size}px`,
            height: `${size}px`,
          })}
          sx={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            backgroundColor: 'rgba(184, 134, 11, 1)',
            borderRadius: '50%',
            boxShadow: '0 0 12px rgba(184, 134, 11, 0.9)',
            transform: 'translate(-50%, -50%)',

            '@keyframes afnm-reforgeanimationeffect-4-animation-0': {
              '0%': {
                transform: 'var(--afnm-reforgeanimationeffect-4-0)',
                opacity: 1,
              },
              '50%': {
                opacity: 1,
                transform: 'var(--afnm-reforgeanimationeffect-4-1)',
              },
              '100%': {
                transform: 'var(--afnm-reforgeanimationeffect-4-2)',
                opacity: 0,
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
        background: 'rgba(0, 0, 0, 0.92)',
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
              phase === 'fusion'
                ? `centerFusion ${TIMING.FUSION_DURATION * animationSpeed}s ease-out forwards`
                : undefined,
          }}
          sx={{
            width: '320px',
            height: '320px',
            position: 'relative',

            '@keyframes centerFusion': {
              '0%': { transform: 'scale(1)' },
              '50%': { transform: 'scale(1.7)' },
              '100%': { transform: 'scale(1)' },
            },
          }}
        >
          {/* Core forge glow */}
          <Box
            style={{
              animation:
                phase === 'fusion'
                  ? `forgeFlash ${TIMING.FUSION_DURATION * animationSpeed}s ease-out forwards`
                  : 'forgeGlow 2.2s ease-in-out infinite',
            }}
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              backgroundColor: 'rgba(205, 127, 50, 0.45)',
              borderRadius: '50%',
              filter: 'blur(40px)',

              '@keyframes forgeGlow': {
                '0%, 100%': {
                  opacity: 0.45,
                  transform: 'scale(1)',
                  filter: 'blur(40px) brightness(1)',
                },
                '50%': {
                  opacity: 0.75,
                  transform: 'scale(1.4)',
                  filter: 'blur(40px) brightness(1.4)',
                },
              },

              '@keyframes forgeFlash': {
                '0%': {
                  opacity: 0.75,
                  transform: 'scale(1)',
                  filter: 'blur(40px) brightness(1.3)',
                },
                '50%': {
                  opacity: 1,
                  transform: 'scale(2.8)',
                  filter: 'blur(40px) brightness(2.2)',
                },
                '100%': {
                  opacity: 0.75,
                  transform: 'scale(1.4)',
                  filter: 'blur(40px) brightness(1.5)',
                },
              },
            }}
          />

          {/* Result item with progress */}
          <Box
            style={{
              animation:
                phase === 'reveal'
                  ? `itemReveal ${TIMING.REVEAL_DURATION * animationSpeed}s ease-out forwards`
                  : `borderForge ${TIMING.GATHERING_DURATION * animationSpeed}s ease-out forwards`,
            }}
            sx={{
              position: 'absolute',
              width: '150px',
              height: '150px',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              overflow: 'hidden',
              background: 'rgba(0, 0, 0, 0.75)',
              border: '5px solid rgba(139, 90, 43, 0.45)',

              '@keyframes borderForge': {
                '0%': {
                  borderColor: 'rgba(139, 90, 43, 0.45)',
                  boxShadow: '0 0 25px rgba(139, 90, 43, 0.35)',
                },
                '100%': {
                  borderColor: 'rgba(184, 134, 11, 1)',
                  boxShadow: '0 0 90px rgba(184, 134, 11, 0.95)',
                },
              },

              '@keyframes itemReveal': {
                '0%': {
                  transform: 'translate(-50%, -50%) scale(1)',
                  opacity: 1,
                },
                '50%': {
                  transform: 'translate(-50%, -50%) scale(1.35)',
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate(-50%, -50%) scale(1)',
                  opacity: 1,
                },
              },
            }}
          >
            {/* Radial fill effect */}
            <Box
              style={{
                animation:
                  phase === 'gathering'
                    ? `radialFill ${TIMING.GATHERING_DURATION * animationSpeed}s ease-out forwards`
                    : undefined,
              }}
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',

                background:
                  'radial-gradient(circle, rgba(205, 127, 50, 0.95) 0%, rgba(184, 134, 11, 0.75) 70%, transparent 100%)',

                borderRadius: '50%',
                transform: 'scale(0)',
                filter: 'brightness(0.75)',

                '@keyframes radialFill': {
                  '0%': {
                    transform: 'scale(0)',
                    backgroundColor: 'rgba(139, 90, 43, 0.75)',
                    filter: 'brightness(0.75)',
                  },
                  '50%': {
                    backgroundColor: 'rgba(218, 145, 70, 0.95)',
                    filter: 'brightness(1.3)',
                  },
                  '100%': {
                    transform: 'scale(1.6)',
                    backgroundColor: 'rgba(184, 134, 11, 1)',
                    filter: 'brightness(1.7)',
                  },
                },
              }}
            />

            {/* Result item image */}
            {itemMap[resultItem.name]?.icon && (
              <Box
                component="img"
                src={itemMap[resultItem.name].icon}
                sx={{
                  width: '95px',
                  height: '95px',
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  objectFit: 'contain',
                  zIndex: 2,
                  '@keyframes itemPulse': {
                    '0%, 100%': {
                      transform: 'translate(-50%, -50%) scale(1)',
                    },
                    '50%': {
                      transform: 'translate(-50%, -50%) scale(1.25)',
                    },
                  },
                }}
                style={{
                  filter:
                    phase === 'fusion'
                      ? 'drop-shadow(0 0 40px rgba(184, 134, 11, 1)) brightness(1.9)'
                      : phase === 'reveal'
                        ? 'drop-shadow(0 0 45px rgba(184, 134, 11, 1)) brightness(2.1)'
                        : 'drop-shadow(0 0 15px rgba(205, 127, 50, 0.7))',
                  opacity: phase === 'gathering' ? 0.25 : 1,
                  animation:
                    phase === 'reveal'
                      ? `itemPulse ${TIMING.REVEAL_DURATION * animationSpeed * 0.5}s ease-out forwards`
                      : undefined,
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
          {createMaterialSpirals()}
        </>
      )}

      {/* Fusion phase shockwaves */}
      {phase === 'fusion' && (
        <>
          <Box
            style={{
              animation: `fusionWave1 ${TIMING.FUSION_DURATION * animationSpeed}s ease-out forwards`,
            }}
            sx={{
              position: 'absolute',
              width: '130px',
              height: '130px',
              left: '50%',
              top: '50%',
              border: '9px solid rgba(205, 127, 50, 1)',
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',

              '@keyframes fusionWave1': {
                '0%': {
                  transform: 'translate(-50%, -50%) scale(0)',
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate(-50%, -50%) scale(7.5)',
                  opacity: 0,
                },
              },
            }}
          />
          <Box
            style={{
              animation: `fusionWave2 ${TIMING.FUSION_DURATION * animationSpeed * 1.35}s ease-out forwards`,
            }}
            sx={{
              position: 'absolute',
              width: '130px',
              height: '130px',
              left: '50%',
              top: '50%',
              border: '7px solid rgba(184, 134, 11, 0.95)',
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              animationDelay: `${0.12 * animationSpeed}s`,

              '@keyframes fusionWave2': {
                '0%': {
                  transform: 'translate(-50%, -50%) scale(0)',
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate(-50%, -50%) scale(9.5)',
                  opacity: 0,
                },
              },
            }}
          />
        </>
      )}

      {/* Reveal phase effects */}
      {phase === 'reveal' && (
        <>
          <Box
            style={{
              animation: `revealBurst ${TIMING.REVEAL_DURATION * animationSpeed * 0.75}s ease-out forwards`,
            }}
            sx={{
              position: 'absolute',
              width: '270px',
              height: '270px',
              left: '50%',
              top: '50%',
              border: '6px solid rgba(184, 134, 11, 1)',
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',

              '@keyframes revealBurst': {
                '0%': {
                  transform: 'translate(-50%, -50%) scale(0.4)',
                  opacity: 0,
                },
                '20%': {
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate(-50%, -50%) scale(4.2)',
                  opacity: 0,
                },
              },
            }}
          />
          {createBurstParticles()}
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
            top: '25%',
            animationDelay: `${0.25 * animationSpeed}s`,
            opacity: 0,

            '@keyframes textReveal': {
              '0%': {
                transform: 'translateY(-35px) scale(0.75)',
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
              fontSize: '54px',
              fontWeight: 'bold',
              color: '#DAA520',
              textShadow: '0 0 40px rgba(205, 127, 50, 0.8)',
              filter: 'drop-shadow(0 0 18px rgba(205, 127, 50, 0.95))',
            }}
          >
            {completeText ?? t('Reforge Complete!')}
          </Typography>
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '28px',
              color: 'rgba(184, 134, 11, 0.98)',
              mt: 2,
              textShadow: '0 0 15px rgba(205, 127, 50, 0.5)',
            }}
          >
            {resultText
              ? resultText(resultItem.displayName ?? resultItem.name)
              : t('Reforged into {resultItemName}', {
                  resultItemName: resultItem.displayName ?? resultItem.name,
                })}
          </Typography>
        </Box>
      )}
    </Box>
  );
};
