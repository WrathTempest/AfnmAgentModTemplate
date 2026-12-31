import { customPortraitTransform } from '../../util/customPortraitTransform';
import { Box } from '@mui/material';
import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useAnimSfx } from '../../components/audio/useAnimSfx';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { clearAnimations } from '../../store/slices/crafting/craftingSlice';
import type { RootState } from '../../store';
import AnimatedPath from './AnimatedPath';
import { BindPoint } from './bindPoint';
import { AvatarCanvas } from '../../components/game/AvatarCanvas';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';

interface AvatarComponentProps {
  techniqueRef: React.MutableRefObject<HTMLElement | undefined>;
  image: string;
  animations: string;
  getPosition: (bindPoint: BindPoint) => DOMRect | undefined;
}

const AvatarComponent: React.FC<AvatarComponentProps> = ({
  techniqueRef,
  image,
  animations,
  getPosition,
}) => {
  const dispatch = useDispatch();
  const vfxOff = useContext(VfxContext).quality === 'off';
  const craftingPlayer = useSelector((state: RootState) => state.crafting.player);
  const lastActionType = useSelector(
    (state: RootState) => state.crafting.progressState?.lastActionType,
  );

  const [bump, setBump] = useState(false);
  const [buffAnim, setBuffAnim] = useState(false);
  const [stabilityupAnim, setStabilityupAnim] = useState(false);
  const [_stabilitydownAnim, setStabilitydownAnim] = useState(false);
  const [perfectionAnim, setPerfectionAnim] = useState(false);
  const [completionAnim, setCompletionAnim] = useState(false);
  const [poolAnim, setPoolAnim] = useState(false);
  const [failedAnim, setFailedAnim] = useState(false);

  // State for current animation image (similar to combat)
  const [currentAnim, setCurrentAnim] = useState<string | null>(null);
  const currentAnimRef = useRef(currentAnim);
  currentAnimRef.current = currentAnim;

  const playSfx = usePlaySfx();
  useAnimSfx('Fuse', completionAnim, playSfx);
  useAnimSfx('Refine', perfectionAnim, playSfx);
  useAnimSfx('Stabilize', stabilityupAnim, playSfx);
  useAnimSfx('Buff', buffAnim, playSfx);
  useAnimSfx('Pool', poolAnim, playSfx);
  useAnimSfx('Failed', failedAnim, playSfx);

  // Trigger animation when lastActionType changes
  useEffect(() => {
    if (lastActionType && craftingPlayer) {
      // Set the appropriate image based on action type
      let animImage: string | null = null;
      if (lastActionType === 'support' && craftingPlayer.supportImage) {
        animImage = craftingPlayer.supportImage;
      } else if (lastActionType === 'stabilize' && craftingPlayer.defensiveImage) {
        animImage = craftingPlayer.defensiveImage;
      } else if (lastActionType === 'refine' && craftingPlayer.utilityImage) {
        animImage = craftingPlayer.utilityImage;
      } else if (lastActionType === 'fusion' && craftingPlayer.aggressiveImage) {
        animImage = craftingPlayer.aggressiveImage;
      }

      if (animImage) {
        setCurrentAnim(animImage);
        const timeout = setTimeout(() => {
          if (currentAnimRef.current === animImage) {
            setCurrentAnim(null);
          }
        }, 300);

        return () => clearTimeout(timeout);
      }
    }
  }, [lastActionType, craftingPlayer]);

  // Get the current image to display (similar to combat's getImage())
  const getImage = () => {
    if (currentAnim) {
      return currentAnim;
    }
    return image;
  };
  const displayImage = getImage();
  const frame = craftingPlayer?.customPortraitFrame;
  const canvasStyle: React.CSSProperties = frame
    ? {
        bottom: 0,
        left: 0,
        transform: customPortraitTransform(frame),
      }
    : { bottom: 0, left: '-5vw' };

  // Collect all possible images for GPU texture pre-loading
  const allPoseImages = useMemo(
    () =>
      [
        image,
        craftingPlayer?.supportImage,
        craftingPlayer?.defensiveImage,
        craftingPlayer?.utilityImage,
        craftingPlayer?.aggressiveImage,
      ].filter((url): url is string => !!url),
    [image, craftingPlayer],
  );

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

    if (split.includes('stabilityup')) {
      setStabilityupAnim(true);
      setTimeout(() => setStabilityupAnim(false), 500);
    }

    if (split.includes('stabilitydown')) {
      setStabilitydownAnim(true);
      setTimeout(() => setStabilitydownAnim(false), 250);
    }

    if (split.includes('perfection')) {
      setPerfectionAnim(true);
      setTimeout(() => setPerfectionAnim(false), 500);
    }

    if (split.includes('completion')) {
      setCompletionAnim(true);
      setTimeout(() => setCompletionAnim(false), 500);
    }

    if (split.includes('pool')) {
      setPoolAnim(true);
      setTimeout(() => setPoolAnim(false), 500);
    }

    if (split.includes('failedAction')) {
      setFailedAnim(true);
      setTimeout(() => setFailedAnim(false), 500);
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
        <Box
          ref={techniqueRef}
          style={{
            animation: bump ? 'bump 250ms' : 'breathing 5s infinite',
          }}
          sx={{
            width: '100%',
            height: '100%',
            position: 'relative',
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
          {/* Character image: WebGL shader crossfade, or a static image when vfx is off */}
          <AvatarCanvas
            currentImage={displayImage}
            allImages={allPoseImages}
            fadeDurationMs={300}
            canvasStyle={canvasStyle}
            staticImage={vfxOff}
          />
        </Box>
      </Box>
      {stabilityupAnim && (
        <AnimatedPath
          source="technique"
          target="stability"
          colour="gold"
          getPosition={getPosition}
        />
      )}
      {perfectionAnim && (
        <AnimatedPath
          source="technique"
          target="perfection"
          colour="cyan"
          getPosition={getPosition}
        />
      )}
      {completionAnim && (
        <AnimatedPath
          source="technique"
          target="completion"
          colour="lime"
          getPosition={getPosition}
        />
      )}
    </>
  );
};

export default React.memo(AvatarComponent);
