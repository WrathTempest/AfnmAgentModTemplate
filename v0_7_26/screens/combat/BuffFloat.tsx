import { Box } from '@mui/material';
import React, { useContext, useRef } from 'react';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { FloatingCombatImage } from '../../types/buff';
import { RenderBounds } from './RenderBounds';
import { useAnimationQueueEffect } from './useAnimationQueue';
import { MultiElementAttackComponent } from './MultiElementAttackComponent';

interface BuffFloatProps {
  name: string;
  stacks: number;
  combatImage: FloatingCombatImage;
  enemyBounds: React.MutableRefObject<RenderBounds>;
  needsFlip: boolean;
  offset?: { x: number; y: number };
}

export const BuffFloat: React.FC<BuffFloatProps> = ({
  name,
  stacks,
  combatImage,
  enemyBounds,
  needsFlip,
  offset,
}) => {
  const speedMult = useContext(CombatContext).speedMult;
  const { vfxScale } = useContext(GameSettings);

  const bumpRef = useRef<HTMLDivElement>(null);
  useAnimationQueueEffect([needsFlip ? 'enemy' : 'player', 'buff', name, 'bump'], (entries) => {
    const element = bumpRef.current;
    const animation = entries.length ? 'buffBump' : 'none';
    if (element && element.style.animationName !== animation)
      element.style.animationName = animation;
  });

  const divRef = useRef<HTMLImageElement>(null);

  const getImage = (): string => {
    if (combatImage.imageOverrides) {
      const override = combatImage.imageOverrides.findLast((e) => e.stacks <= stacks);
      if (override) {
        return override.image;
      }
    }

    return combatImage.image;
  };
  const image = getImage();
  const baseScale = combatImage?.stacksScale
    ? Math.min(1 + stacks * combatImage.stacksScale, 9)
    : 1;
  const scale = baseScale * vfxScale;

  return (
    <>
      <Box
        sx={{
          position: 'relative',
        }}
        aria-hidden="true"
        style={{
          zIndex: combatImage.zIndex ?? (combatImage.flight === 'hover' ? 2 : 0),
          transform: needsFlip
            ? `scale3d(-1,1,1) translate3d(${(offset?.x ?? 0) * scale * 0.5}px, ${(offset?.y ?? 0) * scale * 0.5}px, 0)`
            : `translate3d(${(offset?.x ?? 0) * scale * 0.5}px, ${(offset?.y ?? 0) * scale * 0.5}px, 0)`,
        }}
      >
        <Box
          ref={bumpRef}
          sx={{
            '@keyframes buffBump': {
              '0%, 100%': {
                transform: 'translate3d(0px, 0px, 0)',
              },
              '50%': {
                transform: 'translate3d(10px, 0px, 0)',
              },
            },
          }}
          style={{
            animationDuration: `${150 * speedMult}ms`,
          }}
        >
          {stacks > 0 && (
            <Box
              style={{
                transform:
                  combatImage?.entrance === 'rotate'
                    ? 'rotate3d(0,0,1,0turn) translate3d(-50%, -200px, 0)'
                    : 'translate3d(-50%, -200px, 0) scale3d(1,1,1)',
                animation:
                  combatImage?.entrance === 'rotate'
                    ? `${250 * speedMult}ms enterRotate`
                    : `${250 * speedMult}ms enterGrow`,
              }}
              sx={{
                width: "6vw",
                height: "6vw",
                position: "absolute",
                left: "50%",
                top: 0,
                transformOrigin: 'bottom center',

                '@keyframes enterRotate': {
                  '0%': {
                    opacity: 0,
                    transform: 'rotate3d(0,0,1,-0.25turn) translate3d(-50%, -200px, 0)',
                  },
                  '100%': {
                    opacity: 1,
                    transform: 'rotate3d(0,0,1,0turn) translate3d(-50%, -200px, 0)',
                  },
                },

                '@keyframes enterGrow': {
                  '0%': {
                    opacity: 0,
                    transform: 'translate3d(-50%, -200px, 0) scale3d(0,0,1)',
                  },
                  '100%': {
                    opacity: 1,
                    transform: 'translate3d(-50%, -200px, 0) scale3d(1,1,1)',
                  },
                }
              }}>
              <Box
                ref={divRef}
                component="img"
                src={image}
                style={{
                  transform: combatImage?.stacksScale ? `scale3d(${scale},${scale},1)` : undefined,
                  transition: `${250 * speedMult}ms transform`,
                }}
                sx={{
                  width: "100%",
                  height: "100%"
                }} />
            </Box>
          )}
          {stacks === 0 && (
            <Box
              style={{
                transform:
                  combatImage?.entrance === 'rotate'
                    ? 'rotate3d(0,0,1,0.25turn) translate3d(-50%, -200px, 0)'
                    : 'translate3d(-50%, -200px, 0) scale3d(0,0,1)',
                animation:
                  combatImage?.entrance === 'rotate'
                    ? `${250 * speedMult}ms exitRotate`
                    : `${250 * speedMult}ms exitGrow`,
              }}
              sx={{
                width: "6vw",
                height: "6vw",
                position: "absolute",
                left: "50%",
                top: 0,
                transformOrigin: 'bottom center',
                opacity: 0,

                '@keyframes exitRotate': {
                  '0%': {
                    opacity: 1,
                    transform: 'rotate3d(0,0,1,0turn) translate3d(-50%, -200px, 0)',
                  },
                  '100%': {
                    opacity: 0,
                    transform: 'rotate3d(0,0,1,0.25turn) translate3d(-50%, -200px, 0)',
                  },
                },

                '@keyframes exitGrow': {
                  '0%': {
                    opacity: 1,
                    transform: 'translate3d(-50%, -200px, 0) scale3d(1,1,1)',
                  },
                  '100%': {
                    opacity: 0,
                    transform: 'translate3d(-50%, -200px, 0) scale3d(0,0,1)',
                  },
                }
              }}>
              <Box
                ref={divRef}
                component="img"
                src={image}
                style={{
                  transform: combatImage?.stacksScale ? `scale3d(${scale},${scale},1)` : undefined,
                  transition: `${250 * speedMult}ms transform`,
                }}
                sx={{
                  width: "100%",
                  height: "100%"
                }} />
            </Box>
          )}
        </Box>
      </Box>
      <MultiElementAttackComponent
        source={() => divRef.current?.getBoundingClientRect()}
        target={() => enemyBounds.current.technique}
        keyBase={[needsFlip ? 'enemy' : 'player', 'buff', name]}
      />
    </>
  );
};
