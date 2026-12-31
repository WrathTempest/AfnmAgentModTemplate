import { Box } from '@mui/material';
import React, { useContext, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { clearAnimations } from '../../store/slices/crafting/craftingSlice';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { AvatarCanvas } from '../../components/game/AvatarCanvas';
import type {
  DualCultivationReceiving,
  DualCultivationReceivingImages,
  IntimateTrait,
} from '../../types/dualCultivation';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { IntimateTraitTooltip } from '../../components/tooltip/IntimateTraitTooltip';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { dualCultivationTraits } from '../../data/tutorial/tutorialIds';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { t } from '../../util/translation';
import { useDualCultivationPose } from './useDualCultivationPose';

interface PartnerAvatarComponentProps {
  image: string;
  allReceivingImages: string[];
  animations: string;
  receiving?: DualCultivationReceiving[];
  receivingImages?: DualCultivationReceivingImages;
  traits: IntimateTrait[];
}

const PartnerAvatarComponent: React.FC<PartnerAvatarComponentProps> = ({
  image,
  allReceivingImages,
  animations,
  receiving,
  receivingImages,
  traits,
}) => {
  const dispatch = useDispatch();
  const vfxContext = useContext(VfxContext);

  const [satisfactionAnim, setSatisfactionAnim] = useState(false);
  const displayImage = useDualCultivationPose(image, receiving, receivingImages);

  useEffect(() => {
    const split = animations.split(',');

    if (split.includes('satisfaction')) {
      setSatisfactionAnim(true);
      setTimeout(() => setSatisfactionAnim(false), 500);
    }

    if (split.length > 0) {
      dispatch(clearAnimations());
    }
  }, [animations]);

  return (
    <Box sx={{
      position: "relative"
    }}>
      <Box
        sx={{
          width: "30vw",
          height: "30vw",
          position: "relative",
          mb: "-10vw",
          transform: 'scale3d(-1,1,1)'
        }}>
        <Box
          sx={{
            width: "100%",
            height: "100%",
            position: "relative",
            animation: 'breathing 2.5s infinite normal',
            transformOrigin: 'bottom center',

            '@keyframes breathing': {
              '0%': {
                transform: 'scale3d(1,1,1)',
              },
              '25%': {
                transform: 'scale3d(1.01,1.01,1)',
              },
              '30%': {
                transform: 'scale3d(1.01,1.01,1)',
              },
              '60%': {
                transform: 'scale3d(1,1,1)',
              },
              '100%': {
                transform: 'scale3d(1,1,1)',
              },
            }
          }}>
          <AvatarCanvas
            currentImage={displayImage}
            allImages={[image, ...allReceivingImages]}
            fadeDurationMs={300}
            staticImage={vfxContext.quality === 'off' || allReceivingImages.length === 0}
            showImageUntilReady
          />
          {vfxContext.quality === 'high' && (
            <>
              {satisfactionAnim && (
                <Box
                  style={{
                    maskImage: `url(${safeUrlEncode(displayImage)})`,
                  }}
                  sx={{
                    position: "absolute",
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    maskRepeat: 'no-repeat',
                    maskSize: 'contain',
                    maskPosition: 'center',
                    containerType: 'size'
                  }}>
                  <Box
                    style={{
                      animation: `satisfactionFlash ${250}ms`,
                    }}
                    sx={{
                      flexGrow: 1,
                      background: 'pink',
                      opacity: 0,

                      '@keyframes satisfactionFlash': {
                        '0%, 100%': {
                          opacity: 0,
                        },
                        '50%': {
                          opacity: 0.4,
                        },
                      }
                    }}></Box>
                </Box>
              )}
            </>
          )}
        </Box>
      </Box>
      <Box
        sx={{
          position: "absolute",
          bottom: "0",
          right: "0",
          p: 1
        }}>
        <TutorialWrapper elementId={dualCultivationTraits}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column"
            }}>
            {traits.map((trait, index) => (
              <GameTooltip provider={() => <IntimateTraitTooltip intimateTrait={trait} />}>
                <Box
                  key={index}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: "rgba(0,0,0,0.5)",
                    color: "white",
                    px: 1,
                    borderRadius: "20px",
                    mt: 1,
                    border: '2px outset gold'
                  }}>
                  {t(trait.name)}
                </Box>
              </GameTooltip>
            ))}
          </Box>
        </TutorialWrapper>
      </Box>
    </Box>
  );
};

export default React.memo(PartnerAvatarComponent);
