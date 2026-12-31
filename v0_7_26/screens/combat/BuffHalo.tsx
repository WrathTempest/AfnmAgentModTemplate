import { Box } from '@mui/material';
import React, { useContext, useRef } from 'react';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { HaloCombatImage } from '../../types/buff';
import { TechniqueElement } from '../../types/element';
import { RenderBounds } from './RenderBounds';
import { useAnimationQueue } from './useAnimationQueue';
import { MultiElementAttackComponent } from './MultiElementAttackComponent';

interface BuffHaloProps {
  buffName: string;
  stacks: number;
  combatImage: HaloCombatImage;
  animations: string;
  i: number;
  left: string;
  top: string;
  enemyBounds: React.MutableRefObject<RenderBounds>;
  needsFlip: boolean;
  element?: TechniqueElement | TechniqueElement[];
}

const BuffHalo: React.FC<BuffHaloProps> = ({
  buffName,
  stacks,
  combatImage,
  animations: _animations,
  i,
  left,
  top,
  enemyBounds,
  needsFlip,
  element: _element,
}) => {
  const speedMult = useContext(CombatContext).speedMult;

  const bump = useAnimationQueue([left ? 'player' : 'enemy', 'buff', buffName, 'bump']);

  const divRef = useRef<HTMLDivElement>(null);

  const buffOffset = i * 25;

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
  const scale =
    ((combatImage.baseScale ?? 0.5) + Math.min(stacks * (combatImage.stacksScale ?? 0), 1)) * 0.7;
  const glowColour = combatImage.glowColour ?? '#ffce6b';

  return (
    <>
      <Box
        id="buffHalo"
        aria-hidden="true"
        style={{
          transform: needsFlip ? 'scale3d(-1,1,1)' : undefined,
        }}
        sx={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      >
        <Box
          style={{
            animationName: bump.length > 0 ? 'haloBump' : 'none',
            animationDuration: `${150 * speedMult}ms`,
            animationDelay: buffOffset * speedMult + 'ms',
            left: left,
            top: top,
          }}
          sx={{
            position: 'absolute',

            '@keyframes haloBump': {
              '0%, 100%': {
                transform: 'translate3d(0px, 0px, 0)',
              },
              '50%': {
                transform: 'translate3d(0px, -10px, 0)',
              },
            },
          }}
        >
          <Box
            style={{
              transform: `scale3d(${scale},${scale},1)`,
            }}
            sx={{
              width: '10vw',
              height: '10vw',
              transition: '0.5s transform, 0.5s top, 0.5s left',
            }}
          >
            <Box
              style={{
                animation:
                  stacks > 0
                    ? `haloCreated ${0.5 * speedMult}s forwards`
                    : `haloRemoved ${0.5 * speedMult}s forwards`,
              }}
              sx={{
                width: '100%',
                height: '100%',
                opacity: 0,

                '@keyframes haloCreated': {
                  '0%': {
                    transform: 'scale3d(0,0,1)',
                    opacity: 0,
                  },
                  '100%': {
                    transform: 'scale3d(1,1,1)',
                    opacity: 1,
                  },
                },

                '@keyframes haloRemoved': {
                  '0%': {
                    transform: 'scale3d(1,1,1)',
                    opacity: 1,
                  },
                  '100%': {
                    transform: 'scale3d(2,2,1)',
                    opacity: 0,
                  },
                },
              }}
            >
              {/* Soft glow behind the icon */}
              <Box
                style={{
                  background: `radial-gradient(circle, ${glowColour} 0%, transparent 70%)`,
                  animationName: 'haloGlow',
                  animationDuration: `${3 + ((i % 3) - 1.5)}s`,
                  animationTimingFunction: 'ease-in-out',
                  animationIterationCount: 'infinite',
                  animationDelay: -i + 's',
                }}
                sx={{
                  position: 'absolute',
                  left: '-15%',
                  top: '-15%',
                  width: '130%',
                  height: '130%',
                  borderRadius: '50%',
                  filter: 'blur(4px)',
                  opacity: 0.85,

                  '@keyframes haloGlow': {
                    '0%, 100%': {
                      opacity: 0.35,
                      transform: 'scale3d(0.9,0.9,1)',
                    },
                    '50%': {
                      opacity: 0.38,
                      transform: 'scale3d(1.1,1.1,1)',
                    },
                  },
                }}
              />
              <Box
                ref={divRef}
                component="img"
                src={image}
                style={{
                  animationName: 'haloFloating',
                  animationDuration: `${5 + ((i % 3) - 1.5)}s`,
                  animationTimingFunction: 'ease-out',
                  animationIterationCount: 'infinite',
                  animationDelay: -i + 's',
                }}
                sx={{
                  width: '100%',
                  height: '100%',
                  position: 'relative',
                  objectFit: 'contain',
                  borderRadius: '10px',
                  transformOrigin: 'bottom center',

                  '@keyframes haloFloating': {
                    '0%': {
                      transform: 'translate3d(0px, 0px, 0)',
                    },
                    '50%': {
                      transform: 'translate3d(0px, -6px, 0)',
                    },
                    '100%': {
                      transform: 'translate3d(0px, 0px, 0)',
                    },
                  },
                }}
              />
            </Box>
          </Box>
        </Box>
      </Box>

      {enemyBounds.current.technique && divRef.current && (
        <MultiElementAttackComponent
          keyBase={[left ? 'player' : 'enemy', 'buff', buffName]}
          source={() => divRef.current?.getBoundingClientRect()}
          target={enemyBounds.current.technique}
        />
      )}
    </>
  );
};

export default React.memo(BuffHalo);
