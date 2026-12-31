import { CloudArcCanvas } from './vfx/CloudArcCanvas';
import { Box } from '@mui/material';
import React, { useContext, useEffect, useRef } from 'react';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { ArcCombatImage } from '../../types/buff';
import { TechniqueElement } from '../../types/element';
import { RenderBounds } from './RenderBounds';
import { useAnimationQueueEffect, type AnimationEntry } from './useAnimationQueue';
import { dancingWeaponPose } from './presentation/dancingWeaponMotion';
import { MultiElementAttackComponent } from './MultiElementAttackComponent';

interface BuffArcProps {
  buffName: string;
  stacks: number;
  combatImage: ArcCombatImage;
  animations: string;
  i: number;
  left: string;
  top: string;
  enemyBounds: React.MutableRefObject<RenderBounds>;
  needsFlip: boolean;
  element?: TechniqueElement | TechniqueElement[];
  dancingWeapon?: boolean;
}

const BuffArc: React.FC<BuffArcProps> = ({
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
  dancingWeapon,
}) => {
  const isDancingWeapon = dancingWeapon ?? false;
  const speedMult = useContext(CombatContext).speedMult;

  const bumpRef = useRef<HTMLDivElement>(null);
  useAnimationQueueEffect([needsFlip ? 'enemy' : 'player', 'buff', buffName, 'bump'], (entries) => {
    const element = bumpRef.current;
    const animation = entries.length ? 'buffBump' : 'none';
    if (element && element.style.animationName !== animation)
      element.style.animationName = animation;
  });

  const divRef = useRef<HTMLDivElement>(null);
  const attackRef = useRef<HTMLDivElement>(null);
  const flight = useRef<Animation | undefined>(undefined);
  const seen = useRef(new Set<string>());
  const attack = (entries: readonly AnimationEntry[]) => {
    if (!isDancingWeapon) return;
    const fresh = entries.filter((entry) => !seen.current.has(entry.id));
    if (!fresh.length) return;
    for (const entry of fresh) seen.current.add(entry.id);
    if (seen.current.size > 100) seen.current = new Set(entries.map((entry) => entry.id));
    const element = attackRef.current;
    if (!element) return;
    flight.current?.cancel();
    const source = element.getBoundingClientRect();
    const target = enemyBounds.current.technique;
    if (!target) return;
    const home = { x: 0, y: 0 };
    const destination = {
      x: (target.x + target.width / 2 - source.x - source.width / 2) * (needsFlip ? -1 : 1),
      y: target.y + target.height / 2 - source.y - source.height / 2,
    };
    const frames = Array.from({ length: 41 }, (_, index) => {
      const pose = dancingWeaponPose(
        home,
        destination,
        index / 40,
        0.5,
        1,
        combatImage.bladeAngle,
        source.height * 0.35 * (combatImage.baseScale ?? 1),
      );
      return {
        offset: index / 40,
        transform: `translate(${pose.x}px, ${pose.y}px) rotate(${pose.angle}rad)`,
      };
    });
    flight.current = element.animate(frames, { duration: 600 * speedMult });
  };
  const attackKey = [needsFlip ? 'enemy' : 'player', 'buff', buffName, 'attack'];
  useAnimationQueueEffect(attackKey, attack);
  useAnimationQueueEffect([...attackKey, 'weapon'], attack);
  useAnimationQueueEffect([...attackKey, 'blood'], attack);
  useAnimationQueueEffect([...attackKey, 'cloud'], attack);
  useAnimationQueueEffect([...attackKey, 'blossom'], attack);
  useAnimationQueueEffect([...attackKey, 'fist'], attack);
  useAnimationQueueEffect([...attackKey, 'celestial'], attack);
  useAnimationQueueEffect([...attackKey, 'none'], attack);
  useEffect(() => () => flight.current?.cancel(), []);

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
  const baseScale = combatImage.baseScale ?? 1;
  const maxScale = Math.max(baseScale, combatImage.maxScale ?? baseScale + 2);
  const scale = Math.min(
    baseScale + Math.min(stacks * (combatImage.stacksScale ?? 0), 2),
    maxScale,
  );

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
            left: left,
            top: top,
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
          {combatImage.formationImage && (
            <Box
              component="img"
              src={combatImage.formationImage}
              sx={{
                position: 'absolute',
                width: '10vw',
                height: '10vw',
                objectFit: 'contain',
                transform: `scale(${scale})`,
              }}
            />
          )}
          <Box ref={attackRef}>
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
                      ? `buffArcCreated ${0.5 * speedMult}s forwards`
                      : `buffArcRemoved ${0.5 * speedMult}s forwards`,
                }}
                sx={{
                  width: '100%',
                  height: '100%',
                  opacity: 0,

                  '@keyframes buffArcCreated': {
                    '0%': {
                      transform: 'scale3d(0,0,1)',
                      opacity: 0,
                    },
                    '100%': {
                      transform: 'scale3d(1,1,1)',
                      opacity: 1,
                    },
                  },

                  '@keyframes buffArcRemoved': {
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
                {combatImage.effect ? (
                  <Box ref={divRef} sx={{ width: '100%', height: '100%' }}>
                    <CloudArcCanvas />
                  </Box>
                ) : (
                  <Box
                    ref={divRef}
                    component="img"
                    src={combatImage.weaponImage ?? image}
                    style={{
                      animationName: 'floating',
                      animationDuration: `${5 + ((i % 3) - 1.5)}s`,
                      animationTimingFunction: 'ease-out',
                      animationIterationCount: 'infinite',
                      animationDelay: -i + 's',
                    }}
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      borderRadius: '10px',
                      transformOrigin: 'bottom center',

                      '@keyframes floating': {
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
                  />
                )}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>

      {!isDancingWeapon && (
        <MultiElementAttackComponent
          keyBase={[needsFlip ? 'enemy' : 'player', 'buff', buffName]}
          source={() => divRef.current?.getBoundingClientRect()}
          target={() => enemyBounds.current.technique}
        />
      )}
    </>
  );
};

export default React.memo(BuffArc);
