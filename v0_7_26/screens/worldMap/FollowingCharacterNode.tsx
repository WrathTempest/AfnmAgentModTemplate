import { Box } from '@mui/material';
import { memo } from 'react';
import { NodeProps } from 'reactflow';
import { Character, PlayerEntity, MountItem } from '../../types';
import { getFullItem } from '../../util/getFullItem';
import { getCharacterVisuals } from '../../util/getCharacterVisuals';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { mapSpriteOutline } from './mapSpriteOutline';
import { getMapSpriteImage, useSmallMapSprites } from './mapSpriteImages';

function FollowingCharacterNodeComponent({
  data: { character, player: _player, mount },
  id,
}: NodeProps<{
  character: Character;
  player: PlayerEntity;
  mount: MountItem | undefined;
}>) {
  const smallSprites = useSmallMapSprites();
  const actualMount = mount ? (getFullItem(mount) as MountItem) : undefined;
  const { flags } = useGameFlags();
  const parsedFollowerIndex = Number.parseInt(id.replace('followingCharacter_', ''), 10);
  const followerIndex = Number.isNaN(parsedFollowerIndex) ? 0 : parsedFollowerIndex;
  const animationDelay = `-${1.3 + followerIndex * 0.35}s`;
  const mountAnimationDuration = `${5.3 + followerIndex * 0.25}s`;
  const breathingAnimationDuration = `${5.2 + followerIndex * 0.2}s`;

  return (
    <Box
      aria-hidden="true"
      style={{
        animationDelay: animationDelay,
        animation: mount ? `mountFloat ${mountAnimationDuration} infinite` : undefined,
      }}
      sx={{
        position: "relative",
        mt: "-25px",
        ml: "-25px",
        pointerEvents: 'none',

        '@keyframes mountFloat': {
          '0%, 100%': {
            transform: 'translate3d(0px, 0px, 0)',
          },
          '50%': {
            transform: 'translate3d(0px, -5px, 0)',
          },
        }
      }}>
      {actualMount && (
        <Box
          component="img"
          src={getMapSpriteImage(actualMount.icon, smallSprites)}
          decoding="async"
          style={{
            filter: mapSpriteOutline,
            transform:
              actualMount.customTransform ?? 'translate3d(5px, 45px, 0) rotate3d(0,0,1,0.65turn)',
          }}
          sx={{
            position: "absolute",
            width: "100px",
            height: "100px"
          }} />
      )}
      <Box
        component="img"
        src={getMapSpriteImage(getCharacterVisuals(character, flags).image, smallSprites)}
        decoding="async"
        style={{
          filter: mapSpriteOutline,
          animationDelay: animationDelay,
          animation: `breathing ${breathingAnimationDuration} infinite`,
        }}
        sx={{
          width: "100px",
          height: "100px",
          transformOrigin: 'bottom center',

          '@keyframes breathing': {
            '0%': {
              transform: 'scale3d(1,1,1)',
            },
            '25%, 30%': {
              transform: 'scale3d(1.01,1.01,1)',
            },
            '60%': {
              transform: 'scale3d(1,1,1)',
            },
            '100%': {
              transform: 'scale3d(1,1,1)',
            },
          }
        }} />
    </Box>
  );
}

// Rendered every frame by FollowingCharactersOverlay (which follows the
// viewport during a pan). Memoised so a pan only moves each character's
// transform instead of re-resolving visuals and rebuilding styles per frame.
export const FollowingCharacterNode = memo(FollowingCharacterNodeComponent);
