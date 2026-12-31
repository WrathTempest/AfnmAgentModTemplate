import { Box } from '@mui/material';
import React, { useContext, useRef } from 'react';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { CombatArtefact, CombatEntity } from '../../types/entity';
import { RenderBounds } from './RenderBounds';
import { ArtefactRoundState } from '../../types/combat';
import { useAnimationQueue } from './useAnimationQueue';
import { MultiElementAttackComponent } from './MultiElementAttackComponent';

interface ArtefactComponentProps {
  artefact: CombatArtefact;
  entity: React.MutableRefObject<CombatEntity>;
  i: number;
  numArtefacts: number;
  partyMemberOffset: number; // Number of party members (to offset artefact positioning)
  totalSlots: number; // Total party members + artefacts
  roundState: ArtefactRoundState | undefined;
  enemyBounds: React.MutableRefObject<RenderBounds>;
  // Which combat side the owning entity is on. Artefacts (puppets) are drawn
  // facing the opponent, so we mirror them on the right side the same way the
  // owner avatar is mirrored in AvatarComponent.
  left: boolean;
  // Scene-normalisation scale. Shrinks the artefact sprite (not its technique row, which
  // must stay readable) so it matches a shrunk owner.
  visualScale?: number;
}
const ArtefactComponent: React.FC<ArtefactComponentProps> = (props) => {
  const speedMult = useContext(CombatContext).speedMult;

  const animationSide = props.entity.current.entityType === 'Enemy' ? 'enemy' : 'player';
  const bump = useAnimationQueue([animationSide, 'artefact', 'bump']);
  const buffAnim = useAnimationQueue([animationSide, 'artefact', 'buff']);
  const debuffAnim = useAnimationQueue([animationSide, 'artefact', 'debuff']);

  const divRef = useRef<HTMLDivElement | null>(null);

  const artefactIndex = props.i + props.partyMemberOffset;
  const isEven = artefactIndex % 2 === 0;
  const groupOffset = Math.floor(artefactIndex / 2);

  // Alternate left-right positioning for more natural spread
  const leftPosition = isEven
    ? `calc(1vw + ${groupOffset * 2}vw)` // Left side, progressively moving right
    : `calc(${30 / props.totalSlots - 10}vw - ${groupOffset * 2}vw)`; // Right side, progressively moving left

  // Stack loadout slot 0 (the leftmost-equipped artefact) at the top of the
  // vertical column and slot N-1 (the rightmost) at the bottom. The old
  // ordering placed slot 0 closest to the entity's feet and slot N-1 furthest
  // below, which read bottom→top in the combat UI. Inverting the index here
  // flips that so the visual sort matches loadout order, matching what the
  // original report asked for ("it fired them off from top to bottom").
  const verticalStackIndex = props.i;

  return (
    <>
      <Box
        ref={divRef}
        style={{
          transform:
            // Mirror the puppet sprite on the right side so it faces the opponent
            // (the same flip the owner avatar gets in AvatarComponent). The flip
            // lives on the outer positioning box so it composes cleanly with the
            // inner visualScale transform when the owner is shrunk for scene
            // normalisation.
            props.left ? undefined : 'scaleX(-1)',
          left: leftPosition,
          bottom: `calc(${props.partyMemberOffset > 0 ? `-${3 + verticalStackIndex * 3}vw` : `-${2 + verticalStackIndex * 3}vw`})`,
        }}
        sx={{
          width: '10vw',
          height: '10vw',
          position: 'absolute',
        }}
      >
        <Box
          style={{
            transform:
              props.visualScale && props.visualScale < 1
                ? `scale(${props.visualScale})`
                : undefined,
            transformOrigin:
              props.visualScale && props.visualScale < 1 ? 'bottom center' : undefined,
          }}
          sx={{
            position: 'relative',
            width: '100%',
            height: '100%',
          }}
        >
          {buffAnim && (
            <Box
              sx={{
                display: 'flex',
                position: 'absolute',
                width: '100%',
                height: '100%',
              }}
            >
              <Box
                component="img"
                src={props.artefact.icon}
                style={{
                  animation: `artefactbuff ${250 * speedMult}ms`,
                }}
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  borderRadius: '10px',
                  transformOrigin: 'bottom center',

                  '@keyframes artefactbuff': {
                    '0%': {
                      transform: 'scale3d(1,1,1)',
                      opacity: 1,
                    },
                    '100%': {
                      transform: 'scale3d(1.2,1.2,1)',
                      opacity: 0,
                    },
                  },
                }}
              />
            </Box>
          )}
          {debuffAnim && (
            <Box
              sx={{
                display: 'flex',
                position: 'absolute',
                width: '100%',
                height: '100%',
              }}
            >
              <Box
                component="img"
                src={props.artefact.icon}
                style={{
                  animation: `artefactdebuff ${250 * speedMult}ms`,
                }}
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  borderRadius: '10px',
                  transformOrigin: 'bottom left',

                  '@keyframes artefactdebuff': {
                    '0%': {
                      transform: 'scale3d(1,1,1) translate3d(0,0,0)',
                      opacity: 1,
                    },
                    '100%': {
                      transform: 'scale3d(1.2,1,1) translate3d(10px,0,0)',
                      opacity: 0,
                    },
                  },
                }}
              />
            </Box>
          )}
          <Box
            component="img"
            src={props.artefact.icon}
            style={{
              animationName: bump ? 'artefactBumpLeft' : 'artefactFloating',
              animationDuration: `${bump ? 0.25 * speedMult : 5 + ((props.i % 2) - 1)}s`,
              animationTimingFunction: bump ? 'ease' : 'ease-out',
              animationIterationCount: bump ? 1 : 'infinite',
              animationDirection: 'normal',
              animationDelay: bump ? '0s' : props.i + 's',
            }}
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              borderRadius: '10px',
              transformOrigin: 'bottom center',

              '@keyframes artefactBumpLeft': {
                '0%': {
                  transform: 'translate3d(0, 0, 0)',
                },
                '50%': {
                  transform: 'translate3d(15px, 0, 0)',
                },
                '100%': {
                  transform: 'translate3d(0, 0, 0)',
                },
              },

              '@keyframes artefactFloating': {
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
        </Box>
      </Box>
      {divRef.current && props.enemyBounds.current.technique && (
        <MultiElementAttackComponent
          keyBase={[animationSide, 'artefact', props.artefact.name]}
          source={() => divRef.current?.getBoundingClientRect()}
          target={props.enemyBounds.current.technique}
        />
      )}
    </>
  );
};
export const MemoArtefactComponent = React.memo(ArtefactComponent);
