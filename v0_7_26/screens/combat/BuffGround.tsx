import { Box } from '@mui/material';
import React, { useContext, useRef } from 'react';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { GroundCombatImage } from '../../types/buff';
import { TechniqueElement } from '../../types/element';
import { RenderBounds } from './RenderBounds';
import { useAnimationQueueEffect } from './useAnimationQueue';
import { MultiElementAttackComponent } from './MultiElementAttackComponent';

interface BuffGroundProps {
  buffName: string;
  stacks: number;
  combatImage: GroundCombatImage;
  animations: string;
  i: number;
  left: string;
  top: string;
  enemyBounds: React.MutableRefObject<RenderBounds>;
  needsFlip: boolean;
  element?: TechniqueElement | TechniqueElement[];
}

const BuffGround: React.FC<BuffGroundProps> = ({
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
  const { vfxScale } = useContext(GameSettings);

  const bumpRef = useRef<HTMLDivElement>(null);
  useAnimationQueueEffect([needsFlip ? 'enemy' : 'player', 'buff', buffName, 'bump'], (entries) => {
    const element = bumpRef.current;
    const animation = entries.length ? 'buffBump' : 'none';
    if (element && element.style.animationName !== animation)
      element.style.animationName = animation;
  });

  const divRef = useRef<HTMLImageElement | null>(null);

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
    ((combatImage.scale ?? 1) + Math.min(stacks * (combatImage.stacksScale ?? 0), 2)) * vfxScale;

  return (
    <>
      <Box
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
        }}
      >
        <Box
          ref={bumpRef}
          style={{
            animationDuration: `${150 * speedMult}ms`,
            animationDelay: buffOffset * speedMult + 'ms',
            right: left,
            bottom: top,
          }}
          sx={{
            position: 'absolute',

            '@keyframes buffBump': {
              '0%, 100%': {
                transform: 'translate3d(0px, 0px, 0)',
              },
              '50%': {
                transform: 'translate3d(10px, 0px, 0)',
              },
            },
          }}
        >
          <Box
            style={{
              transform: `scale3d(${scale},${scale},1)`,
            }}
            sx={{
              width: '8vw',
              height: '8vw',
              transition: '0.5s transform, 0.5s top, 0.5s left',
            }}
          >
            <Box
              style={{
                animation:
                  stacks > 0
                    ? `buffGroundCreated ${0.5 * speedMult}s forwards`
                    : `buffGroundRemoved ${0.5 * speedMult}s forwards`,
              }}
              sx={{
                width: '100%',
                height: '100%',
                opacity: 0,

                '@keyframes buffGroundCreated': {
                  '0%': {
                    transform: 'scale3d(0,0,1)',
                    opacity: 0,
                  },
                  '100%': {
                    transform: 'scale3d(1,1,1)',
                    opacity: 1,
                  },
                },

                '@keyframes buffGroundRemoved': {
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
              <Box
                ref={divRef}
                component="img"
                src={image}
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  borderRadius: '10px',
                }}
              />
            </Box>
          </Box>
        </Box>
      </Box>

      <MultiElementAttackComponent
        source={() => divRef.current?.getBoundingClientRect()}
        target={() => enemyBounds.current.technique}
        keyBase={[needsFlip ? 'enemy' : 'player', 'buff', buffName]}
      />
    </>
  );
};

export default React.memo(BuffGround);
