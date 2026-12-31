import { Box } from '@mui/material';
import { memo } from 'react';
import { NodeProps } from 'reactflow';
import { PlayerEntity, MountItem } from '../../types';
import { getFullItem } from '../../util/getFullItem';
import { useActivePlayerPosePack } from '../../components/hooks/useActivePlayerPosePack';
import { mapSpriteOutline } from './mapSpriteOutline';
import { getMapSpriteImage, useSmallMapSprites } from './mapSpriteImages';

function PlayerNodeComponent({ data }: NodeProps<PlayerEntity>) {
  const smallSprites = useSmallMapSprites();
  const actualMount = data.mount ? (getFullItem(data.mount) as MountItem) : undefined;
  const posePack = useActivePlayerPosePack(data);
  const baseImage = posePack.idle;

  return (
    <Box
      aria-hidden="true"
      style={{
        animation: data.mount ? 'mountFloat 5s infinite' : undefined,
      }}
      sx={{
        position: 'relative',
        pointerEvents: 'none',

        '@keyframes mountFloat': {
          '0%, 100%': {
            transform: 'translate3d(0px, 0px, 0)',
          },
          '50%': {
            transform: 'translate3d(0px, -5px, 0)',
          },
        },
      }}
    >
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
            position: 'absolute',
            width: '100px',
            height: '100px',
          }}
        />
      )}
      <Box
        component="img"
        src={getMapSpriteImage(baseImage, smallSprites)}
        decoding="async"
        style={{
          filter: mapSpriteOutline,
          transform: posePack.flipX ? 'scaleX(-1)' : undefined,
        }}
        sx={{
          width: '100px',
          height: '100px',
          animation: 'breathing 5s infinite',
          transformOrigin: 'bottom center',

          '@keyframes breathing': {
            '0%': {
              transform: `${posePack.flipX ? 'scaleX(-1) ' : ''}scale3d(1,1,1)`,
            },
            '25%, 30%': {
              transform: `${posePack.flipX ? 'scaleX(-1) ' : ''}scale3d(1.01,1.01,1)`,
            },
            '60%': {
              transform: `${posePack.flipX ? 'scaleX(-1) ' : ''}scale3d(1,1,1)`,
            },
            '100%': {
              transform: `${posePack.flipX ? 'scaleX(-1) ' : ''}scale3d(1,1,1)`,
            },
          },
        }}
      />
    </Box>
  );
}

// Rendered every frame by PlayerOverlay (which follows the viewport during a
// pan). Memoised so a pan only moves the overlay's transform instead of
// re-resolving the pose pack / mount and rebuilding styles on every frame.
export const PlayerNode = memo(PlayerNodeComponent);
