import { cssVariableStyle } from '../../util/inlineStyles';
import React, { ReactNode, useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import Prando from 'prando';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useRewardAnimationSpeed } from '../../components/contexts/gameSettings/useRewardAnimationSpeed';
import { itemMap } from '../../data/items/items';
import { Item } from '../../types/item';
import { t } from '../../util/translation';

interface UpgradeAnimationEffectProps {
  onComplete: () => void;
  materials: Item[];
  resultItem: Item;
}

// Shared timing constants to keep everything in sync
const TIMING = {
  GATHERING_DURATION: 2.0,
  FUSION_DURATION: 0.6,
  REVEAL_DURATION: 1.5,
  PARTICLE_COUNT: 50,
  RING_COUNT: 4,
};

export const UpgradeAnimationEffect: React.FC<UpgradeAnimationEffectProps> = ({
  onComplete,
  materials,
  resultItem,
}) => {
  const playSfx = usePlaySfx();
  const animationSpeed = useRewardAnimationSpeed();
  const [phase, setPhase] = useState<'gathering' | 'fusion' | 'reveal'>('gathering');

  useEffect(() => {
    setTimeout(() => playSfx('Destiny'), 100 * animationSpeed);

    const timer1 = setTimeout(() => {
      setPhase('fusion');
      playSfx('BreakthroughLightning');
    }, TIMING.GATHERING_DURATION * animationSpeed * 1000);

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
      (TIMING.GATHERING_DURATION + TIMING.FUSION_DURATION + TIMING.REVEAL_DURATION) *
        animationSpeed *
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
    const rnd = new Prando('upgrade-particles');

    for (let i = 0; i < TIMING.PARTICLE_COUNT; i++) {
      const angle = (i / TIMING.PARTICLE_COUNT) * 360 + rnd.next(-15, 15);
      const distance = rnd.next(350, 600);
      const size = rnd.nextInt(2, 7);
      const delay = rnd.next(0, 0.3);

      output.push(
        <Box
          key={`particle-${i}`}
          style={cssVariableStyle({
            transform: `translate(-50%, -50%) rotate(${angle}deg)`,
            '--afnm-upgradeanimationeffect-0-1': `translate(-50%, -50%) rotate(${angle}deg) translateX(-${distance}px) scale(0)`,
            '--afnm-upgradeanimationeffect-0-2': `translate(-50%, -50%) rotate(${angle}deg) translateX(-${distance * 0.9}px) scale(1)`,
            '--afnm-upgradeanimationeffect-0-3': `translate(-50%, -50%) rotate(${angle}deg) translateX(0px) scale(0.3)`,
            animation: `afnm-upgradeanimationeffect-0-animation-0 ${TIMING.GATHERING_DURATION * animationSpeed}s ease-in forwards`,
            animationDelay: `${delay * animationSpeed}s`,
            width: `${size}px`,
            height: `${size}px`,
          })}
          sx={{
            position: "absolute",
            left: "50%",
            top: "50%",
            backgroundColor: 'rgba(255, 140, 0, 0.8)',
            borderRadius: '50%',
            boxShadow: '0 0 8px rgba(255, 140, 0, 0.6)',

            '@keyframes afnm-upgradeanimationeffect-0-animation-0': {
              '0%': {
                transform: 'var(--afnm-upgradeanimationeffect-0-1)',
                opacity: 0,
                backgroundColor: 'rgba(200, 100, 0, 0.6)',
                filter: 'brightness(0.7)',
              },
              '10%': {
                transform: 'var(--afnm-upgradeanimationeffect-0-2)',
                opacity: 0.9,
                filter: 'brightness(1)',
              },
              '50%': {
                backgroundColor: 'rgba(255, 160, 0, 0.9)',
                filter: 'brightness(1.3)',
              },
              '100%': {
                transform: 'var(--afnm-upgradeanimationeffect-0-3)',
                opacity: 0,
                backgroundColor: 'rgba(255, 215, 0, 1)',
                filter: 'brightness(1.8)',
              },
            }
          }} />,
      );
    }

    return output;
  };

  const createRings = (): ReactNode[] => {
    const output: ReactNode[] = [];

    for (let i = 0; i < TIMING.RING_COUNT; i++) {
      const startSize = 900 + i * 250;
      const endSize = 120;
      const delay = i * 0.15;

      output.push(
        <Box
          key={`ring-${i}`}
          style={cssVariableStyle({
            animationDelay: `${delay * animationSpeed}s`,
            '--afnm-upgradeanimationeffect-1-1': `${startSize}px`,
            '--afnm-upgradeanimationeffect-1-2': `${startSize}px`,
            '--afnm-upgradeanimationeffect-1-3': `${endSize}px`,
            '--afnm-upgradeanimationeffect-1-4': `${endSize}px`,
            animation: `afnm-upgradeanimationeffect-1-animation-0 ${TIMING.GATHERING_DURATION * animationSpeed}s ease-out forwards`,
          })}
          sx={{
            position: "absolute",
            left: "50%",
            top: "50%",
            border: '4px solid rgba(255, 140, 0, 0.5)',
            borderRadius: '50%',
            transform: 'translate(-50%, -50%)',

            '@keyframes afnm-upgradeanimationeffect-1-animation-0': {
              '0%': {
                width: 'var(--afnm-upgradeanimationeffect-1-1)',
                height: 'var(--afnm-upgradeanimationeffect-1-2)',
                opacity: 0,
                borderColor: 'rgba(200, 100, 0, 0.3)',
              },
              '20%': {
                opacity: 0.7,
                borderColor: 'rgba(255, 140, 0, 0.6)',
              },
              '80%': {
                borderColor: 'rgba(255, 200, 0, 0.8)',
              },
              '100%': {
                width: 'var(--afnm-upgradeanimationeffect-1-3)',
                height: 'var(--afnm-upgradeanimationeffect-1-4)',
                opacity: 0,
                borderColor: 'rgba(255, 215, 0, 0.9)',
              },
            }
          }} />,
      );
    }

    return output;
  };

  const createMaterialSpirals = (): ReactNode[] => {
    const output: ReactNode[] = [];
    const materialCount = materials.length;

    materials.forEach((material, index) => {
      const angleOffset = (index / materialCount) * 360;
      const startDistance = 450;

      output.push(
        <Box
          key={`material-${index}`}
          style={cssVariableStyle({
            transform: `translate(-50%, -50%) rotate(${angleOffset}deg) translateX(-${startDistance}px)`,
            '--afnm-upgradeanimationeffect-2-1': `translate(-50%, -50%) rotate(${angleOffset}deg) translateX(-${startDistance}px) scale(1)`,
            '--afnm-upgradeanimationeffect-2-2': `translate(-50%, -50%) rotate(${angleOffset}deg) translateX(-${startDistance}px) scale(1)`,
            '--afnm-upgradeanimationeffect-2-3': `translate(-50%, -50%) rotate(${angleOffset + 90}deg) translateX(-50px) scale(0.6)`,
            '--afnm-upgradeanimationeffect-2-4': `translate(-50%, -50%) rotate(${angleOffset + 180}deg) translateX(0px) scale(0.1)`,
            animation: `afnm-upgradeanimationeffect-2-animation-0 ${TIMING.GATHERING_DURATION * animationSpeed}s ease-in forwards`,
            animationDelay: `${index * 0.08 * animationSpeed}s`,
          })}
          sx={{
            position: "absolute",
            width: "80px",
            height: "80px",
            left: "50%",
            top: "50%",

            '@keyframes afnm-upgradeanimationeffect-2-animation-0': {
              '0%': {
                transform: 'var(--afnm-upgradeanimationeffect-2-1)',
                opacity: 0,
              },
              '15%': {
                opacity: 1,
                transform: 'var(--afnm-upgradeanimationeffect-2-2)',
              },
              '70%': {
                opacity: 1,
                transform: 'var(--afnm-upgradeanimationeffect-2-3)',
              },
              '100%': {
                transform: 'var(--afnm-upgradeanimationeffect-2-4)',
                opacity: 0,
                filter: 'brightness(2.5)',
              },
            }
          }}>
          {itemMap[material.name]?.icon && (
            <Box
              component="img"
              src={itemMap[material.name].icon}
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                filter: 'drop-shadow(0 0 15px rgba(255, 140, 0, 0.8))',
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
    const burstCount = 30;
    const rnd = new Prando('burst-particles');

    for (let i = 0; i < burstCount; i++) {
      const angle = (i / burstCount) * 360 + rnd.next(-10, 10);
      const distance = rnd.next(150, 350);
      const size = rnd.nextInt(3, 8);
      const delay = rnd.next(0, 0.15);

      output.push(
        <Box
          key={`burst-${i}`}
          style={cssVariableStyle({
            '--afnm-upgradeanimationeffect-4-0': `translate(-50%, -50%) rotate(${angle}deg) translateX(0px) scale(0)`,
            '--afnm-upgradeanimationeffect-4-1': `translate(-50%, -50%) rotate(${angle}deg) translateX(${distance * 0.5}px) scale(1.2)`,
            '--afnm-upgradeanimationeffect-4-2': `translate(-50%, -50%) rotate(${angle}deg) translateX(${distance}px) scale(0)`,
            animation: `afnm-upgradeanimationeffect-4-animation-0 ${TIMING.REVEAL_DURATION * animationSpeed * 0.6}s ease-out forwards`,
            animationDelay: `${delay * animationSpeed}s`,
            width: `${size}px`,
            height: `${size}px`,
          })}
          sx={{
            position: "absolute",
            left: "50%",
            top: "50%",
            backgroundColor: 'rgba(255, 215, 0, 1)',
            borderRadius: '50%',
            boxShadow: '0 0 10px rgba(255, 215, 0, 0.8)',
            transform: 'translate(-50%, -50%)',

            '@keyframes afnm-upgradeanimationeffect-4-animation-0': {
              '0%': {
                transform: 'var(--afnm-upgradeanimationeffect-4-0)',
                opacity: 1,
              },
              '50%': {
                opacity: 1,
                transform: 'var(--afnm-upgradeanimationeffect-4-1)',
              },
              '100%': {
                transform: 'var(--afnm-upgradeanimationeffect-4-2)',
                opacity: 0,
              },
            }
          }} />,
      );
    }

    return output;
  };

  return (
    <Box
      sx={{
        position: "fixed",
        width: "100vw",
        height: "100vh",
        top: 0,
        left: 0,
        zIndex: 99999,
        background: 'rgba(0, 0, 0, 0.90)',
        pointerEvents: 'none'
      }}>
      {/* Center container */}
      <Box
        sx={{
          position: "absolute",
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center"
        }}>
        <Box
          style={{
            animation:
              phase === 'fusion'
                ? `centerFusion ${TIMING.FUSION_DURATION * animationSpeed}s ease-out forwards`
                : undefined,
          }}
          sx={{
            width: "300px",
            height: "300px",
            position: "relative",

            '@keyframes centerFusion': {
              '0%': { transform: 'scale(1)' },
              '50%': { transform: 'scale(1.6)' },
              '100%': { transform: 'scale(1)' },
            }
          }}>
          {/* Core forge glow */}
          <Box
            style={{
              animation:
                phase === 'fusion'
                  ? `forgeFlash ${TIMING.FUSION_DURATION * animationSpeed}s ease-out forwards`
                  : 'forgeGlow 2s ease-in-out infinite',
            }}
            sx={{
              position: "absolute",
              width: "100%",
              height: "100%",
              backgroundColor: 'rgba(255, 140, 0, 0.4)',
              borderRadius: '50%',
              filter: 'blur(35px)',

              '@keyframes forgeGlow': {
                '0%, 100%': {
                  opacity: 0.4,
                  transform: 'scale(1)',
                  filter: 'blur(35px) brightness(1)',
                },
                '50%': {
                  opacity: 0.7,
                  transform: 'scale(1.3)',
                  filter: 'blur(35px) brightness(1.3)',
                },
              },

              '@keyframes forgeFlash': {
                '0%': {
                  opacity: 0.7,
                  transform: 'scale(1)',
                  filter: 'blur(35px) brightness(1.2)',
                },
                '50%': {
                  opacity: 1,
                  transform: 'scale(2.5)',
                  filter: 'blur(35px) brightness(2)',
                },
                '100%': {
                  opacity: 0.7,
                  transform: 'scale(1.3)',
                  filter: 'blur(35px) brightness(1.4)',
                },
              }
            }} />

          {/* Result item with progress */}
          <Box
            style={{
              animation:
                phase === 'reveal'
                  ? `itemReveal ${TIMING.REVEAL_DURATION * animationSpeed}s ease-out forwards`
                  : `borderForge ${TIMING.GATHERING_DURATION * animationSpeed}s ease-out forwards`,
            }}
            sx={{
              position: "absolute",
              width: "140px",
              height: "140px",
              left: "50%",
              top: "50%",
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              overflow: 'hidden',
              background: 'rgba(0, 0, 0, 0.7)',
              border: '4px solid rgba(200, 100, 0, 0.4)',

              '@keyframes borderForge': {
                '0%': {
                  borderColor: 'rgba(200, 100, 0, 0.4)',
                  boxShadow: '0 0 20px rgba(200, 100, 0, 0.3)',
                },
                '100%': {
                  borderColor: 'rgba(255, 215, 0, 1)',
                  boxShadow: '0 0 80px rgba(255, 215, 0, 0.9)',
                },
              },

              '@keyframes itemReveal': {
                '0%': {
                  transform: 'translate(-50%, -50%) scale(1)',
                  opacity: 1,
                },
                '50%': {
                  transform: 'translate(-50%, -50%) scale(1.3)',
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate(-50%, -50%) scale(1)',
                  opacity: 1,
                },
              }
            }}>
            {/* Radial fill effect */}
            <Box
              style={{
                animation:
                  phase === 'gathering'
                    ? `radialFill ${TIMING.GATHERING_DURATION * animationSpeed}s ease-out forwards`
                    : undefined,
              }}
              sx={{
                position: "absolute",
                width: "100%",
                height: "100%",

                background:
                  'radial-gradient(circle, rgba(255, 140, 0, 0.9) 0%, rgba(255, 215, 0, 0.7) 70%, transparent 100%)',

                borderRadius: '50%',
                transform: 'scale(0)',
                filter: 'brightness(0.8)',

                '@keyframes radialFill': {
                  '0%': {
                    transform: 'scale(0)',
                    backgroundColor: 'rgba(200, 100, 0, 0.7)',
                    filter: 'brightness(0.8)',
                  },
                  '50%': {
                    backgroundColor: 'rgba(255, 160, 0, 0.9)',
                    filter: 'brightness(1.2)',
                  },
                  '100%': {
                    transform: 'scale(1.5)',
                    backgroundColor: 'rgba(255, 215, 0, 1)',
                    filter: 'brightness(1.6)',
                  },
                }
              }} />

            {/* Result item image */}
            {itemMap[resultItem.name]?.icon && (
              <Box
                component="img"
                src={itemMap[resultItem.name].icon}
                sx={{
                  width: '90px',
                  height: '90px',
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
                      transform: 'translate(-50%, -50%) scale(1.2)',
                    },
                  },
                }}
                style={{
                  filter:
                    phase === 'fusion'
                      ? 'drop-shadow(0 0 35px rgba(255, 215, 0, 1)) brightness(1.8)'
                      : phase === 'reveal'
                        ? 'drop-shadow(0 0 40px rgba(255, 215, 0, 1)) brightness(2)'
                        : 'drop-shadow(0 0 12px rgba(255, 140, 0, 0.6))',
                  opacity: phase === 'gathering' ? 0.3 : 1,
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
              position: "absolute",
              width: "120px",
              height: "120px",
              left: "50%",
              top: "50%",
              border: '8px solid rgba(255, 140, 0, 1)',
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',

              '@keyframes fusionWave1': {
                '0%': {
                  transform: 'translate(-50%, -50%) scale(0)',
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate(-50%, -50%) scale(7)',
                  opacity: 0,
                },
              }
            }} />
          <Box
            style={{
              animation: `fusionWave2 ${TIMING.FUSION_DURATION * animationSpeed * 1.3}s ease-out forwards`,
            }}
            sx={{
              position: "absolute",
              width: "120px",
              height: "120px",
              left: "50%",
              top: "50%",
              border: '6px solid rgba(255, 215, 0, 0.9)',
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              animationDelay: `${0.1 * animationSpeed}s`,

              '@keyframes fusionWave2': {
                '0%': {
                  transform: 'translate(-50%, -50%) scale(0)',
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate(-50%, -50%) scale(9)',
                  opacity: 0,
                },
              }
            }} />
        </>
      )}
      {/* Reveal phase effects */}
      {phase === 'reveal' && (
        <>
          <Box
            style={{
              animation: `revealBurst ${TIMING.REVEAL_DURATION * animationSpeed * 0.7}s ease-out forwards`,
            }}
            sx={{
              position: "absolute",
              width: "250px",
              height: "250px",
              left: "50%",
              top: "50%",
              border: '5px solid rgba(255, 215, 0, 1)',
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',

              '@keyframes revealBurst': {
                '0%': {
                  transform: 'translate(-50%, -50%) scale(0.5)',
                  opacity: 0,
                },
                '20%': {
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate(-50%, -50%) scale(4)',
                  opacity: 0,
                },
              }
            }} />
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
            position: "absolute",
            width: "100%",
            top: "25%",
            animationDelay: `${0.2 * animationSpeed}s`,
            opacity: 0,

            '@keyframes textReveal': {
              '0%': {
                transform: 'translateY(-30px) scale(0.8)',
                opacity: 0,
              },
              '100%': {
                transform: 'translateY(0) scale(1)',
                opacity: 1,
              },
            }
          }}>
          <Typography
            sx={{
              textAlign: "center",
              fontSize: "52px",
              fontWeight: "bold",
              color: '#FFD700',
              textShadow: '0 0 35px rgba(255, 140, 0, 0.7)',
              filter: 'drop-shadow(0 0 15px rgba(255, 140, 0, 0.9))'
            }}>
            {t('Upgrade Complete!')}
          </Typography>
          <Typography
            sx={{
              textAlign: "center",
              fontSize: "26px",
              color: 'rgba(255, 200, 0, 0.95)',
              mt: 2,
              textShadow: '0 0 12px rgba(255, 140, 0, 0.4)'
            }}>
            {t('Forged into {resultItemName}', {
              resultItemName: resultItem.displayName ?? resultItem.name,
            })}
          </Typography>
        </Box>
      )}
    </Box>
  );
};
