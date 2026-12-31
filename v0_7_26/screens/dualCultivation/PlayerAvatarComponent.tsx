import { Box } from '@mui/material';
import React, { useContext, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useAnimSfx } from '../../components/audio/useAnimSfx';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { clearAnimations } from '../../store/slices/crafting/craftingSlice';
import { BindPoint } from './bindPoint';
import AnimatedPath from './AnimatedPath';

import { AvatarCanvas } from '../../components/game/AvatarCanvas';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import type { DualCultivationReceiving, PlayerDualCultivationArtOverride } from '../../types/dualCultivation';
import { useDualCultivationPose } from './useDualCultivationPose';

interface PlayerAvatarComponentProps {
  playerRef: React.MutableRefObject<HTMLElement | undefined>;
  image: string;
  flipX?: boolean;
  allGivingImages: string[];
  giving?: DualCultivationReceiving[];
  givingImages?: PlayerDualCultivationArtOverride['givingImages'];
  animations: string;
  getPosition: (bindPoint: BindPoint) => DOMRect | undefined;
}

const PlayerAvatarComponent: React.FC<PlayerAvatarComponentProps> = ({
  playerRef,
  image,
  flipX = false,
  animations,
  allGivingImages,
  giving,
  givingImages,
  getPosition,
}) => {
  const dispatch = useDispatch();
  const { quality } = useContext(VfxContext);
  const displayImage = useDualCultivationPose(image, giving, givingImages);

  const [bump, setBump] = useState(false);
  const [buffAnim, setBuffAnim] = useState(false);
  const [satisfactionAnim, setSatisfactionAnim] = useState(false);
  const [_energyAnim, setEnergyAnim] = useState(false);

  const playSfx = usePlaySfx();
  useAnimSfx('Satisfaction', satisfactionAnim, playSfx);

  useEffect(() => {
    const split = animations.split(',');

    if (split.includes('bump')) {
      setBump(true);
      setTimeout(() => setBump(false), 250);
    }

    if (split.includes('buff')) {
      setBuffAnim(true);
      setTimeout(() => setBuffAnim(false), 250);
    }

    if (split.includes('satisfaction')) {
      setSatisfactionAnim(true);
      setTimeout(() => setSatisfactionAnim(false), 500);
    }

    if (split.includes('energy')) {
      setEnergyAnim(true);
      setTimeout(() => setEnergyAnim(false), 500);
    }

    if (split.length > 0) {
      dispatch(clearAnimations());
    }
  }, [animations]);

  return (
    <>
      <Box
        sx={{
          width: '30vw',
          height: '30vw',
          position: 'relative',
          mb: '-10vw',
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
              sx={{
                flexGrow: 1,
                p: 2,
                transformOrigin: 'bottom center',
              }}
            >
              <Box
                component="img"
                src={displayImage}
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  borderRadius: '10px',
                  animation: 'buff 250ms',
                  transformOrigin: 'bottom center',

                  '@keyframes buff': {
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
          </Box>
        )}
        <Box
          ref={playerRef}
          style={{
            animation: bump ? 'bump 250ms' : 'breathing 3s infinite',
          }}
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            bottom: 0,
            left: '-5vw',
            transformOrigin: 'bottom center',

            '@keyframes breathing': {
              '0%': {
                transform: 'scale3d(1, 1, 1)',
              },
              '25%, 30%': {
                transform: 'scale3d(1.01, 1.01, 1)',
              },
              '60%': {
                transform: 'scale3d(1, 1, 1)',
              },
              '100%': {
                transform: 'scale3d(1, 1, 1)',
              },
            },

            '@keyframes bump': {
              '0%': {
                transform: 'translate3d(0, 0, 0)',
              },
              '50%': {
                transform: 'translate3d(7px, 0, 0)',
              },
              '100%': {
                transform: 'translate3d(0, 0, 0)',
              },
            },
          }}
        >
          <AvatarCanvas
            currentImage={displayImage}
            allImages={[image, ...allGivingImages]}
            fadeDurationMs={300}
            canvasStyle={flipX ? { transform: 'scaleX(-1)' } : undefined}
            staticImage={quality === 'off' || !(givingImages?.satisfaction || givingImages?.pain)}
            showImageUntilReady
          />
        </Box>
      </Box>
      {satisfactionAnim && (
        <AnimatedPath
          source="player"
          target="satisfaction"
          colour="pink"
          getPosition={getPosition}
        />
      )}
    </>
  );
};

export default React.memo(PlayerAvatarComponent);
