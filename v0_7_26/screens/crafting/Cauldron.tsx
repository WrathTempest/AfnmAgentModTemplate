import { cssVariableStyle } from '../../util/inlineStyles';
import { Star } from '@mui/icons-material';
import { Box } from '@mui/material';
import Prando from 'prando';
import React, { ReactNode, useContext } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { MemoPerfectionGlow } from './PerfectionGlow';
import { MemoStabilityCracks } from './StabilityCracks';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { craftingConditionToColour } from '../../types/crafting';

import { CauldronVessel } from './CauldronVessel';
import { CauldronFlames } from './CauldronFlames';

interface CauldronProps {
  flameIcons: string[];
  size: string;
  gap: number;
}

const Cauldron: React.FC<CauldronProps> = ({ flameIcons, size, gap }) => {
  const vfxContext = useContext(VfxContext);
  const recipe = useSelector((state: RootState) => state.crafting.recipe);
  const condition = useSelector((state: RootState) => state.crafting.progressState?.condition);
  const craftResult = useSelector((state: RootState) => state.crafting.craftResult);
  const perfection = useSelector(
    (state: RootState) => state.crafting.progressState?.perfection ?? 0,
  );
  const [currentCondition, setCurrentCondition] = React.useState(condition);
  const [previousCondition, setPreviousCondition] = React.useState<string | undefined>();
  const [isTransitioning, setIsTransitioning] = React.useState(false);

  // Handle condition transitions
  React.useEffect(() => {
    if (condition !== currentCondition) {
      setPreviousCondition(currentCondition);
      setCurrentCondition(condition);
      setIsTransitioning(true);

      // Clear transition flag after animation completes
      setTimeout(() => {
        setIsTransitioning(false);
        setPreviousCondition(undefined);
      }, 1000);
    }
  }, [condition, currentCondition]);

  if (!recipe || !condition || vfxContext.accessibilityMode) {
    return null;
  }

  const perfectionAnim = craftResult?.state === 'perfect';
  const sublimeAnim = craftResult?.state === 'sublime';

  const getSparkles = (count: number) => {
    const rng = new Prando('perfection');
    const output: ReactNode[] = [];

    for (let i = 0; i < count; i++) {
      const angle = rng.next(0, 1);
      const scale = rng.next(0.8, 1.1);
      output.push(
        <Box
          key={`sparkle-${i}`}
          sx={{
            position: 'absolute',
            width: '10px',
            height: '10px',
            top: '50%',
            left: '50%',
          }}
          style={{
            transform: `rotate3d(0,0,1,${angle}turn) scale3d(${scale},${scale},1)`,
          }}
        >
          <Star
            sx={{
              animation: '2s cauldronSparkleFly',
              color: 'gold',
              '@keyframes cauldronSparkleFly': {
                '0%': {
                  transform: `translate3d(5vw, 0, 0) scale3d(0.5,0.5,1)`,
                  opacity: 1,
                },
                '50%': {
                  opacity: 1,
                },
                '100%': {
                  transform: `translate3d(25vw, 0, 0) scale3d(0.8,0.8,1)`,
                  opacity: 0,
                },
              },
            }}
          />
        </Box>,
      );
    }

    return output;
  };

  // Generate static scattered particles
  const getCauldronParticles = () => {
    const rng = new Prando('cauldron-particles');
    const particles: ReactNode[] = [];
    const particleCount = 60;

    // Calculate color based on perfection
    const getPerfectionColor = () => {
      if (perfection <= 100) {
        // 0-100: purple with increasing opacity
        const opacity = perfection / 100;
        return `rgba(147, 51, 234, ${opacity * 0.6})`; // Purple color, reduced opacity for static particles
      } else {
        // 100+: transition from purple to gold based on progress to next tier
        const excess = perfection - 100;
        const progress = Math.min(excess / 100, 1);
        const r = Math.floor(147 + (255 - 147) * progress);
        const g = Math.floor(51 + (215 - 51) * progress);
        const b = Math.floor(234 + (0 - 234) * progress);
        return `rgba(${r}, ${g}, ${b}, 0.6)`;
      }
    };

    const particleColor = getPerfectionColor();

    for (let i = 0; i < particleCount; i++) {
      const size = rng.next(1, 3);
      // Random position within cauldron shape (rectangular with rounded bottom)
      const x = rng.next(-160, 160); // Full width of cauldron
      const y = rng.next(-160, 160); // Full height of cauldron

      // Check if position is within cauldron bounds (rectangular with rounded bottom)
      const isInBounds = y <= 80 || Math.pow(x / 160, 2) + Math.pow((y - 80) / 80, 2) <= 1;

      // If not in bounds, try again with a fallback position
      const finalX = isInBounds ? x : rng.next(-120, 120);
      const finalY = isInBounds ? y : rng.next(-120, 120);

      // Subtle pulsing animation with random timing
      const pulseDelay = rng.next(0, 3);
      const pulseDuration = rng.next(2, 4);

      particles.push(
        <Box
          key={`particle-${i}`}
          style={cssVariableStyle({
            transform: `translate(-50%, -50%) translate(${finalX}px, ${finalY}px)`,
            '--afnm-cauldron-2-1': `translate(-50%, -50%) translate(${finalX}px, ${finalY}px) scale(0.8)`,
            '--afnm-cauldron-2-2': `translate(-50%, -50%) translate(${finalX}px, ${finalY}px) scale(1.2)`,
            '--afnm-cauldron-2-3': `translate(-50%, -50%) translate(${finalX}px, ${finalY}px) scale(0.8)`,
            background: particleColor,
            boxShadow: `0 0 ${size * 2}px ${particleColor}`,
            animation: `afnm-cauldron-2-animation-0 ${pulseDuration}s infinite ease-in-out`,
            animationDelay: `${pulseDelay}s`,
            width: `${size}px`,
            height: `${size}px`,
          })}
          sx={{
            position: "absolute",
            left: "50%",
            top: "50%",
            borderRadius: '50%',
            opacity: 0.8,

            '@keyframes afnm-cauldron-2-animation-0': {
              '0%': {
                opacity: 0.4,
                transform: 'var(--afnm-cauldron-2-1)',
              },
              '50%': {
                opacity: 1,
                transform: 'var(--afnm-cauldron-2-2)',
              },
              '100%': {
                opacity: 0.4,
                transform: 'var(--afnm-cauldron-2-3)',
              },
            }
          }} />,
      );
    }

    return particles;
  };

  return (
    <Box
      id="cauldron"
      style={{ marginTop: gap }}
      sx={{
        display: "flex",
        position: "relative",
        justifyContent: "center"
      }}>
      {perfectionAnim && (
        <>
          {getSparkles(15)}
          <Box
            style={{
              width: size,
              height: size,
            }}
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              border: '20px solid white',
              opacity: 0,
              animation: '2s cauldronPerfectShockwave',
              filter: 'blur(1px)',

              '@keyframes cauldronPerfectShockwave': {
                '0%': {
                  transform: 'translate(-50%, -50%) scale3d(0.5, 0.5, 1)',
                  opacity: 0.4,
                },
                '100%': {
                  transform: 'translate(-50%, -50%) scale3d(5, 5, 1)',
                  opacity: 0,
                },
              }
            }} />
        </>
      )}
      {sublimeAnim && (
        <>
          {getSparkles(25)}
          <Box
            style={{
              width: size,
              height: size,
            }}
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              border: '20px solid white',
              opacity: 0,
              animation: '2s cauldronPerfectShockwave',
              filter: 'blur(1px)',

              '@keyframes cauldronPerfectShockwave': {
                '0%': {
                  transform: 'translate(-50%, -50%) scale3d(0.5, 0.5, 1)',
                  opacity: 0.4,
                },
                '100%': {
                  transform: 'translate(-50%, -50%) scale3d(5, 5, 1)',
                  opacity: 0,
                },
              }
            }} />
        </>
      )}
      {/* Main cauldron container */}
      <CauldronVessel size={size}>
        <>
          {/* Previous condition overlay (fading out) */}
          {isTransitioning && previousCondition && previousCondition !== 'neutral' && (
            <Box
              style={{
                background: `radial-gradient(circle at center, ${craftingConditionToColour[previousCondition]} 0%, ${craftingConditionToColour[previousCondition]}CC 20%, ${craftingConditionToColour[previousCondition]}88 40%, transparent 70%)`,
              }}
              sx={{
                position: "absolute",
                width: "100%",
                height: "100%",
                opacity: 0,
                animation: 'fadeOut 1s ease-in-out',

                '@keyframes fadeOut': {
                  '0%': { opacity: 1 },
                  '100%': { opacity: 0 },
                }
              }} />
          )}

          {/* Current condition overlay (fading in or steady) */}
          {currentCondition && currentCondition !== 'neutral' && (
            <Box
              style={{
                background: `radial-gradient(circle at center, ${craftingConditionToColour[currentCondition]} 0%, ${craftingConditionToColour[currentCondition]}CC 20%, ${craftingConditionToColour[currentCondition]}88 40%, transparent 70%)`,
                animation: isTransitioning ? 'fadeIn 1s ease-in-out' : 'none',
              }}
              sx={{
                position: "absolute",
                width: "100%",
                height: "100%",
                opacity: 1,

                '@keyframes fadeIn': {
                  '0%': { opacity: 0 },
                  '100%': { opacity: 1 },
                }
              }} />
          )}
          {/* Cauldron particles */}
          <Box
            sx={{
              position: "absolute",
              width: "100%",
              height: "100%",
              pointerEvents: 'none'
            }}>
            {getCauldronParticles()}
          </Box>

          {/* Crafting content (everything that has to stay clipped to the
              cauldron shape). Completion materials are intentionally NOT
              rendered here; they live in CraftingScreen at a higher
              zIndex so the spiral entry is not clipped by overflow:hidden
              and remains visible while flying out to the character
              portrait. */}
          <Box
            sx={{
              position: "absolute",
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center"
            }}>
            <Box
              sx={{
                width: "100%",
                display: "flex",
                justifyContent: "center"
              }}>
              <Box
                sx={{
                  maxWidth: 0,
                  maxHeight: 0,
                  position: "relative"
                }}>
                <MemoPerfectionGlow />
                <MemoStabilityCracks />
              </Box>
            </Box>
          </Box>
        </>
      </CauldronVessel>
      {flameIcons.length > 0 && <CauldronFlames icons={flameIcons} size={size} />}
    </Box>
  );
};
export const MemoCauldron = React.memo(Cauldron);
