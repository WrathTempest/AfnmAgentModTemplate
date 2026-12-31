import { Box } from '@mui/material';
import React from 'react';
import { motion } from 'motion/react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { rarityToColour } from '../../types/rarity';
import { getFullItem } from '../../util/getFullItem';
import { ingredientDropTiming } from './useCraftingEntry';

// Firework star colors: a per-ingredient mix of the completion green
// and the perfection blue, so each of the 3 cauldron slots blooms in
// its own shade. The two palettes are precomputed in their bright and
// dim variants so the helper below can lerp between them and hand back
// a self-contained { bright, dim, glow } triple for the JSX.
const COMPLETION_GREEN_BRIGHT = [120, 255, 140];
const COMPLETION_GREEN_DIM = [50, 200, 80];
const PERFECTION_BLUE_BRIGHT = [120, 230, 255];
const PERFECTION_BLUE_DIM = [50, 180, 220];

const getFireworkColors = (i: number) => {
  // Deterministic mix factor so each ingredient gets a distinct hue
  // (roughly green, mixed, blue for i = 0, 1, 2) without true random.
  const mix = (i * 0.37 + 0.13) % 1;
  const lerp = (a: number, b: number) => Math.round(a * (1 - mix) + b * mix);
  return {
    bright: `rgba(${lerp(COMPLETION_GREEN_BRIGHT[0], PERFECTION_BLUE_BRIGHT[0])}, ${lerp(
      COMPLETION_GREEN_BRIGHT[1],
      PERFECTION_BLUE_BRIGHT[1],
    )}, ${lerp(COMPLETION_GREEN_BRIGHT[2], PERFECTION_BLUE_BRIGHT[2])}, 1)`,
    dim: `rgba(${lerp(COMPLETION_GREEN_DIM[0], PERFECTION_BLUE_DIM[0])}, ${lerp(
      COMPLETION_GREEN_DIM[1],
      PERFECTION_BLUE_DIM[1],
    )}, ${lerp(COMPLETION_GREEN_DIM[2], PERFECTION_BLUE_DIM[2])}, 0.7)`,
    glow: `rgba(${lerp(COMPLETION_GREEN_BRIGHT[0], PERFECTION_BLUE_BRIGHT[0])}, ${lerp(
      COMPLETION_GREEN_BRIGHT[1],
      PERFECTION_BLUE_BRIGHT[1],
    )}, ${lerp(COMPLETION_GREEN_BRIGHT[2], PERFECTION_BLUE_BRIGHT[2])}, 0.8)`,
  };
};

const INNER_STAR_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const OUTER_STAR_ANGLES = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];
const PRIMARY_SPARK_ANGLES = [
  0, 45, 90, 135, 180, 225, 270, 315, 22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5,
];
const EMBER_ANGLES = [11.25, 56.25, 101.25, 146.25, 191.25, 236.25, 281.25, 326.25];

const getSparkPosition = (angleDeg: number, distance: number) => {
  const radians = (angleDeg * Math.PI) / 180;
  return { x: Math.cos(radians) * distance, y: Math.sin(radians) * distance };
};

interface CompletionMaterialsProps {
  /**
   * Whether the drop-in entry animation should play. Set to true once
   * the cauldron is mounted so the ingredients fall in from above;
   * cleared afterwards so the resting position is held without
   * re-running the animation.
   */
  animateEntry?: boolean;
}

const CompletionMaterials: React.FC<CompletionMaterialsProps> = ({ animateEntry }) => {
  const recipe = useSelector((state: RootState) => state.crafting.recipe);
  const recipeStats = useSelector((state: RootState) => state.crafting.recipeStats);
  const completion = useSelector(
    (state: RootState) => state.crafting.progressState?.completion ?? 0,
  );
  const craftResult = useSelector((state: RootState) => state.crafting.craftResult);

  if (!recipe || !recipeStats) {
    return null;
  }

  const getImages = () => {
    if (!recipe?.ingredients) {
      return [''];
    }

    const output: string[] = [];

    for (let i = 0; i < 3; i++) {
      output.push(recipe!.ingredients[i % recipe!.ingredients.length]?.item.icon);
    }

    return output;
  };

  const calculateImagePosition = (angle: number): { left: number; top: number } => {
    const radians = angle * (Math.PI / 180);

    const delta = 1 - Math.min(completion / recipeStats.completion, 1);

    const x = delta * Math.cos(radians);
    const y = delta * Math.sin(radians);

    return {
      left: x,
      top: y,
    };
  };

  const renderMaterial = (img: string) => {
    if (craftResult?.state && craftResult.state !== 'failed') {
      return (
        <>
          <Box
            component="img"
            src={img}
            sx={{
              width: '100%',
              height: '100%',
              position: 'absolute',
              objectFit: 'contain',
              animation: 'completed 1s linear forwards',

              '@keyframes completed': {
                '0%': {
                  filter: 'blur(0px)',
                  opacity: 1,
                },
                '60%': {
                  opacity: 1,
                },
                '100%': {
                  filter: 'blur(25px) contrast(200%)',
                  opacity: 0,
                },
              },
            }}
          />
          <Box
            style={{
              background: rarityToColour[getFullItem(craftResult.item)?.rarity ?? 'mundane'],
            }}
            sx={{
              width: '100%',
              height: '100%',
              position: 'absolute',
              borderRadius: '50%',
              filter: 'blur(25px)',
              animation: 'fadeIn 1s linear forwards',
              opacity: 0,

              '@keyframes fadeIn': {
                '0%': {
                  opacity: 0,
                },
                '100%': {
                  opacity: 1,
                },
              },
            }}
          />
        </>
      );
    }

    if (craftResult?.state === 'failed') {
      return (
        <>
          <Box
            component="img"
            src={img}
            sx={{
              width: '100%',
              height: '100%',
              position: 'absolute',
              objectFit: 'contain',
              clipPath: 'polygon(0 100%, 100% 100%, 100% 75%, 0 21%)',
              animation: 'breakBottom 0.5s linear forwards',

              '@keyframes breakBottom': {
                '0%': {
                  transform: 'translate3d(0px, 0px, 0)',
                  opacity: 1,
                },
                '60%': {
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate3d(5px, 5px, 0) skew(21deg)',
                  opacity: 0,
                },
              },
            }}
          />
          <Box
            component="img"
            src={img}
            sx={{
              width: '100%',
              height: '100%',
              position: 'absolute',
              objectFit: 'contain',
              clipPath: 'polygon(0 0, 100% 0%, 100% 75%, 0 21%)',
              animation: 'breakTop 0.5s linear forwards',

              '@keyframes breakTop': {
                '0%': {
                  transform: 'translate3d(0px, 0px, 0)',
                  opacity: 1,
                },
                '60%': {
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate3d(5px, -5px, 0) skew(-21deg)',
                  opacity: 0,
                },
              },
            }}
          />
        </>
      );
    }

    return (
      <Box
        component="img"
        src={img}
        sx={{
          width: '100%',
          height: '100%',
          position: 'absolute',
          objectFit: 'contain',
        }}
      />
    );
  };

  // The cauldron always showcases exactly 3 ingredients, so the wave
  // is sized to that count: 0.2s per ingredient with a 0.2s gap, for
  // a fixed 0.6s total regardless of the recipe's unique ingredient
  // count.
  const images = getImages();

  return (
    <>
      {images.map((e, i) => {
        const angles = calculateImagePosition(i * 120);
        const { delay, startY } = ingredientDropTiming({ index: i });

        // Wrap each ingredient in a motion.div so the drop-in entry can
        // translate it from above the cauldron. The motion is the new
        // outer element, so the existing float + completion transforms
        // stack on top of it without any changes to their math. The
        // motion.div stays mounted with a stable key, so the initial
        // `{ y: startY, opacity: 0 }` is held until each ingredient's
        // own `delay` elapses. At that moment the y spring starts
        // falling and the opacity snaps to 1, so the ingredient is
        // only visible during its own movement window and never
        // before.
        return (
          <motion.div
            key={`ingredient-${i}`}
            style={{
              position: 'relative',
            }}
            initial={{ y: startY, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={
              animateEntry
                ? {
                    y: {
                      // Spring with a slightly underdamped ratio so
                      // the fall reads as a natural drop: the
                      // ingredient accelerates, the velocity eases
                      // smoothly to zero at the bottom, and a small
                      // overshoot settles it into the cauldron
                      // without a hard stop. The shared `delay`
                      // keeps the spring aligned with the per-
                      // ingredient drop window.
                      type: 'spring',
                      stiffness: 280,
                      damping: 22,
                      mass: 0.6,
                      delay,
                    },
                    opacity: {
                      // Snap to visible the instant the y spring
                      // starts moving, rather than fading in
                      // alongside the fall. The shared `delay`
                      // keeps the snap in lockstep with the per-
                      // ingredient drop window.
                      duration: 0.01,
                      delay,
                      ease: 'linear',
                    },
                  }
                : { duration: 0 }
            }
          >
            <Box
              sx={{
                transformOrigin: 'bottom center',
                '@keyframes float': {
                  '0%': {
                    transform: 'translate3d(0px, 0px, 0)',
                  },
                  '50%': {
                    transform: 'translate3d(0px, 10px, 0)',
                  },
                  '100%': {
                    transform: 'translate3d(0px, 0px, 0)',
                  },
                },
              }}
              style={{
                animation: `float ${5 + ((i % 3) - 1.5)}s ease-out infinite normal`,
                animationDelay: '-' + i + 's',
              }}
            >
              <Box
                style={{
                  transform: `translate3d(calc(min(${8 * angles.left}vw, ${8 * angles.left}vh)), calc(min(${8 * angles.top}vw, ${8 * angles.top}vh)), 0)`,
                }}
                sx={{
                  width: 'calc(min(10vw, 10vh))',
                  height: 'calc(min(10vw, 10vh))',
                  position: 'absolute',
                  mt: 'calc(max(-5vw, -5vh))',
                  ml: 'calc(max(-5vw, -5vh))',
                  transition: 'transform 1s linear',
                }}
              >
                {/* Landing firework star. Once the drop spring has
                    settled, a small burst blooms at the ingredient's
                    centre: a bright flare at the core, 8 radiating
                    lines (the star arms), 8 sparks flying outward,
                    and 4 dimmer embers trailing behind. Everything
                    is keyed to the per-ingredient colour mix, and
                    the whole burst fizzes to nothing over the same
                    ~0.7s window the rest of the entry uses. */}
                {animateEntry &&
                  (() => {
                    const colors = getFireworkColors(i);
                    const burstDelay = delay + 0.2;
                    return (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          width: '100%',
                          height: '100%',
                          transform: 'translate(-50%, -50%)',
                          pointerEvents: 'none',
                        }}
                      >
                        {/* Explosive blast: a bright white flash that
                          pops at the moment of impact. Shorter and
                          punchier than the central flare so the
                          landing reads as an actual explosion rather
                          than a slow bloom. Sits behind the flare.
                          Centred via `top/left/right/bottom: 0 +
                          margin: auto` instead of `transform:
                          translate(-50%, -50%)` so motion's animated
                          scale doesn't fight the centering. */}
                        <motion.div
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            margin: 'auto',
                            width: '60%',
                            height: '60%',
                            borderRadius: '50%',
                            background: `radial-gradient(circle, rgba(255,255,255,1) 0%, ${colors.bright} 35%, transparent 75%)`,
                            boxShadow: `0 0 45px ${colors.glow}, 0 0 90px ${colors.glow}`,
                          }}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: [0, 2.4, 3.3], opacity: [0, 1, 0] }}
                          transition={{
                            duration: 0.35,
                            delay: burstDelay,
                            times: [0, 0.15, 1],
                            ease: 'easeOut',
                          }}
                        />
                        {/* Central flare: bright core that blooms out. */}
                        <motion.div
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            margin: 'auto',
                            width: '45%',
                            height: '45%',
                            borderRadius: '50%',
                            background: `radial-gradient(circle, ${colors.bright} 0%, ${colors.dim} 40%, transparent 100%)`,
                            boxShadow: `0 0 30px ${colors.glow}`,
                          }}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{
                            scale: [0, 2.25, 2.7],
                            opacity: [0, 1, 0],
                          }}
                          transition={{
                            duration: 0.7,
                            delay: burstDelay,
                            times: [0, 0.15, 1],
                          }}
                        />
                        {/* Expanding shockwave ring: a thin coloured
                          ring that races outward from the centre,
                          selling the "explosive" feel of the landing. */}
                        <motion.div
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            margin: 'auto',
                            width: '30%',
                            height: '30%',
                            borderRadius: '50%',
                            border: `2px solid ${colors.bright}`,
                            boxShadow: `0 0 15px ${colors.glow}`,
                          }}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: [0, 4.5, 6], opacity: [0, 0.8, 0] }}
                          transition={{
                            duration: 0.7,
                            delay: burstDelay,
                            times: [0, 0.3, 1],
                            ease: 'easeOut',
                          }}
                        />
                        {/* Inner star arms: 8 thin lines at 45 deg
                          intervals, slightly shorter and brighter
                          than the outer layer. The rotate uses
                          motion's separate `rotate` prop so it
                          stacks cleanly on top of the base style
                          instead of fighting a transform string. */}
                        {INNER_STAR_ANGLES.map((angle) => (
                          <motion.div
                            key={`line-inner-${angle}`}
                            style={{
                              position: 'absolute',
                              top: '50%',
                              left: 'calc(50% - 1px)',
                              width: '2px',
                              height: '0%',
                              background: `linear-gradient(to bottom, transparent, ${colors.bright} 30%, ${colors.dim} 70%, transparent)`,
                              transformOrigin: 'top center',
                              rotate: `${angle}deg`,
                              boxShadow: `0 0 6px ${colors.glow}`,
                            }}
                            initial={{ height: '0%', opacity: 0 }}
                            animate={{
                              height: ['0%', '60%', '65%'],
                              opacity: [0, 1, 0],
                            }}
                            transition={{
                              height: {
                                duration: 0.7,
                                delay: burstDelay,
                                times: [0, 0.3, 1],
                              },
                              opacity: {
                                duration: 0.7,
                                delay: burstDelay,
                                times: [0, 0.3, 1],
                                ease: 'easeOut',
                              },
                            }}
                          />
                        ))}
                        {/* Outer star arms: 8 longer, slightly dimmer
                          lines at 22.5 deg offsets so the star
                          reads as a layered burst rather than a plain
                          asterisk. */}
                        {OUTER_STAR_ANGLES.map((angle) => (
                          <motion.div
                            key={`line-outer-${angle}`}
                            style={{
                              position: 'absolute',
                              top: '50%',
                              left: 'calc(50% - 1px)',
                              width: '2px',
                              height: '0%',
                              background: `linear-gradient(to bottom, transparent, ${colors.bright} 25%, ${colors.dim} 75%, transparent)`,
                              transformOrigin: 'top center',
                              rotate: `${angle}deg`,
                              boxShadow: `0 0 5px ${colors.glow}`,
                            }}
                            initial={{ height: '0%', opacity: 0 }}
                            animate={{
                              height: ['0%', '90%', '95%'],
                              opacity: [0, 0.8, 0],
                            }}
                            transition={{
                              height: {
                                duration: 0.7,
                                delay: burstDelay,
                                times: [0, 0.35, 1],
                              },
                              opacity: {
                                duration: 0.7,
                                delay: burstDelay,
                                times: [0, 0.35, 1],
                                ease: 'easeOut',
                              },
                            }}
                          />
                        ))}
                        {/* Sparks: 16 bright dots (8 on the inner
                          arms at 45 deg, 8 on the outer arms at
                          22.5 deg) that fly outward and fade. The
                          outer-arm sparks travel a shorter distance
                          so the two layers stay distinct. */}
                        {PRIMARY_SPARK_ANGLES.map((angle) => {
                          const isOuter = angle % 45 !== 0;
                          const pos = getSparkPosition(angle, isOuter ? 90 : 105);
                          return (
                            <motion.div
                              key={`spark-${angle}`}
                              style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                margin: 'auto',
                                width: '6px',
                                height: '6px',
                                borderRadius: '50%',
                                background: colors.bright,
                                boxShadow: `0 0 9px ${colors.glow}`,
                              }}
                              initial={{ x: 0, y: 0, opacity: 0 }}
                              animate={{
                                x: pos.x,
                                y: pos.y,
                                opacity: [0, 1, 0],
                              }}
                              transition={{
                                duration: 0.7,
                                delay: burstDelay,
                                times: [0, 0.2, 1],
                              }}
                            />
                          );
                        })}
                        {/* Embers: 8 dimmer, smaller particles fired
                          between every arm on a slight delay so they
                          read as the trailing cinders of the
                          explosion. */}
                        {EMBER_ANGLES.map((angle) => {
                          const pos = getSparkPosition(angle, 75);
                          return (
                            <motion.div
                              key={`ember-${angle}`}
                              style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                margin: 'auto',
                                width: '3px',
                                height: '3px',
                                borderRadius: '50%',
                                background: colors.dim,
                                boxShadow: `0 0 6px ${colors.glow}`,
                              }}
                              initial={{ x: 0, y: 0, opacity: 0 }}
                              animate={{
                                x: pos.x,
                                y: pos.y,
                                opacity: [0, 0.8, 0],
                              }}
                              transition={{
                                duration: 0.7,
                                delay: burstDelay + 0.05,
                                times: [0, 0.25, 1],
                              }}
                            />
                          );
                        })}
                      </Box>
                    );
                  })()}
                <Box
                  sx={{
                    width: '100%',
                    height: '100%',
                    position: 'relative',
                  }}
                >
                  {renderMaterial(e)}
                </Box>
              </Box>
            </Box>
          </motion.div>
        );
      })}
    </>
  );
};
export const MemoCompletionMaterials = React.memo(CompletionMaterials);
