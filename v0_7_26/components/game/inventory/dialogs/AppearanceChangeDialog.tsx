import { recordItemUse } from '../../../../util/activityMetrics';
import { cssVariableStyle } from '../../../../util/inlineStyles';
import { Box, IconButton, Typography } from '@mui/material';
import {
  FemaleOutlined,
  KeyboardArrowLeft,
  KeyboardArrowRight,
  MaleOutlined,
} from '@mui/icons-material';
import { useState, useEffect, useContext, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../../store';
import { updatePlayer } from '../../../../store/slices/playerSlice';
import { removeItem } from '../../../../store/slices/inventorySlice';
import { Sex, sexes, sexToName } from '../../../../types/entity';
import { Item } from '../../../../types/item';
import {
  getActivePlayerPosePack,
  getLegacyPlayerImageId,
  getPlayerImageOptions,
} from '../../../../util/getPlayerImages';
import { usePlaySfx } from '../../../audio/usePlaySfx';
import { GameDialog } from '../../GameDialog';
import { GameButton } from '../../../mui/GameButton';
import { GameTooltip } from '../../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../../tooltip/GameTooltipBox';
import { t } from '../../../../util/translation';
import { GameSettings } from '../../../contexts/gameSettings/gameSettingsContext';

interface AppearanceChangeDialogProps {
  item: Item;
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

export const AppearanceChangeDialog: React.FC<AppearanceChangeDialogProps> = ({
  item,
  isOpen,
  onClose,
  onComplete,
}) => {
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const { appendLegacyPlayerImages } = useContext(GameSettings);

  const persistedSelectionId =
    player.imageId ??
    getLegacyPlayerImageId(player.sex, player.originalImageIndex ?? player.imageIndex ?? 0);

  const [selectedSex, setSelectedSex] = useState<Sex>(player.sex);
  const [selectedImageId, setSelectedImageId] = useState<string>(persistedSelectionId);

  useEffect(() => {
    if (isOpen) {
      setSelectedSex(player.sex);
      setSelectedImageId(persistedSelectionId);
    }
  }, [isOpen, persistedSelectionId, player.sex]);

  const imageOptions = useMemo(() => {
    const options = getPlayerImageOptions(selectedSex, appendLegacyPlayerImages);
    if (
      selectedSex === player.sex &&
      !options.some((option) => option.id === persistedSelectionId)
    ) {
      const legacyOption = getPlayerImageOptions(selectedSex, true).find(
        (option) => option.id === persistedSelectionId,
      );
      if (legacyOption) options.push(legacyOption);
    }
    return options;
  }, [appendLegacyPlayerImages, persistedSelectionId, player.sex, selectedSex]);
  const selectedImageIndex = Math.max(
    0,
    imageOptions.findIndex((option) => option.id === selectedImageId),
  );
  const currentImage = getActivePlayerPosePack(
    selectedSex,
    undefined,
    undefined,
    undefined,
    {},
    undefined,
    imageOptions[selectedImageIndex]?.id,
  ).idle;

  useEffect(() => {
    if (!imageOptions.some((option) => option.id === selectedImageId)) {
      const firstOption = imageOptions[0];
      if (firstOption) setSelectedImageId(firstOption.id);
    }
  }, [imageOptions, selectedImageId]);

  const handlePrevImage = () => {
    if (selectedImageIndex === 0) {
      const previousOption = imageOptions[imageOptions.length - 1];
      if (previousOption) setSelectedImageId(previousOption.id);
    } else {
      setSelectedImageId(imageOptions[selectedImageIndex - 1].id);
    }
    playSfx('Select');
  };

  const handleNextImage = () => {
    const nextOption = imageOptions[(selectedImageIndex + 1) % imageOptions.length];
    if (nextOption) setSelectedImageId(nextOption.id);
    playSfx('Select');
  };

  const handleSexChange = (sex: Sex) => {
    setSelectedSex(sex);
    const nextOptions = getPlayerImageOptions(sex, appendLegacyPlayerImages);
    const nextOption = nextOptions[Math.min(selectedImageIndex, nextOptions.length - 1)];
    if (nextOption) setSelectedImageId(nextOption.id);
    playSfx('Select');
  };

  const handleConfirm = () => {
    const updatedPlayer = {
      ...player,
      sex: selectedSex,
      imageId: selectedImageId,
      imageIndex: undefined,
      originalImageIndex: undefined,
      customImagePath: undefined,
      customImages: undefined,
    };

    dispatch(updatePlayer(updatedPlayer));
    dispatch(removeItem({ ...item, stacks: 1 }));
    recordItemUse(item);

    playSfx('Confirm');
    onComplete();
    onClose();
  };

  const handleCancel = () => {
    playSfx('Cancel');
    onClose();
  };

  const getSexIcon = () => {
    if (selectedSex === 'male') {
      return (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t('Male')}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <MaleOutlined
            sx={(theme) => ({
              color: theme.palette.mode === 'dark' ? '#d4af37' : 'white',
            })}
          />
        </GameTooltip>
      );
    } else {
      return (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t('Female')}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <FemaleOutlined
            sx={(theme) => ({
              color: theme.palette.mode === 'dark' ? '#d4af37' : 'white',
            })}
          />
        </GameTooltip>
      );
    }
  };

  if (!isOpen) return null;

  const hasChanged = selectedSex !== player.sex || selectedImageId !== persistedSelectionId;

  return (
    <GameDialog
      id="appearance-change"
      onClose={handleCancel}
      title={t('Reshape Your Form')}
      width="md"
      showBackdrop
      height="70vh"
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          px: 2,
          pt: 1,
          pb: 2,
          flexGrow: 1,
        }}
      >
        {/* Top: Intro text */}
        <Typography
          sx={{
            fontSize: '120%',
            textAlign: 'center',
            color: 'text.secondary',
          }}
        >
          {t("The pill's power courses through you. Your very essence becomes malleable...")}
        </Typography>

        {/* Middle: Image and gender selector - vertically centered */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            flexGrow: 1,
          }}
        >
          {/* Image with navigation arrows */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              <IconButton
                onClick={handlePrevImage}
                onMouseEnter={() => playSfx('Hover')}
                sx={(theme) => ({
                  color: theme.palette.mode === 'dark' ? '#d4af37' : undefined,
                })}
              >
                <KeyboardArrowLeft sx={{ fontSize: '200%' }} />
              </IconButton>
            </Box>

            <Box
              sx={{
                position: 'relative',
                width: '400px',
                height: '300px',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={[
                  {
                    position: 'absolute',
                    width: '300px',
                    height: '300px',
                    left: 50,
                    top: 50,
                  },
                  (theme) => ({
                    background:
                      'radial-gradient(circle, rgba(0,0,0,255) 0%, rgba(0,0,10,255) 40%, rgba(0,0,10,0) 69%)',
                    border:
                      theme.palette.mode === 'dark' ? '6px double #8b5a2b' : '6px double darkgrey',
                    borderRadius: '200px',
                  }),
                ]}
              />
              <Box
                component="img"
                src={currentImage}
                sx={{
                  position: 'absolute',
                  width: '400px',
                  height: '400px',
                  top: 0,
                  left: 0,
                  animation: 'breathing 5s infinite',
                  transformOrigin: 'bottom center',

                  '@keyframes breathing': {
                    '0%': { transform: 'scale3d(1,1,1)' },
                    '25%, 30%': { transform: 'scale3d(1.01,1.01,1)' },
                    '60%': { transform: 'scale3d(1,1,1)' },
                    '100%': { transform: 'scale3d(1,1,1)' },
                  },
                }}
              />
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              <IconButton
                onClick={handleNextImage}
                onMouseEnter={() => playSfx('Hover')}
                sx={(theme) => ({
                  color: theme.palette.mode === 'dark' ? '#d4af37' : undefined,
                })}
              >
                <KeyboardArrowRight sx={{ fontSize: '200%' }} />
              </IconButton>
            </Box>
          </Box>

          {/* Sex Selection */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                position: 'relative',
                width: '400px',
              }}
            >
              <Box sx={{ height: '35px', width: '300px', position: 'relative' }}>
                <Box
                  sx={(theme) => ({
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    background: theme.palette.mode === 'dark' ? '#3e2723' : 'rgb(50,50,50)',
                    borderRadius: '15px',
                  })}
                />
                <Box
                  sx={{
                    display: 'flex',
                    width: '100%',
                    height: '100%',
                    position: 'absolute',
                    justifyContent: 'center',
                  }}
                >
                  {sexes.map((sex) => (
                    <GameButton
                      key={sex}
                      onClick={() => handleSexChange(sex)}
                      sx={(theme) => ({
                        px: 1,
                        cursor: 'pointer',
                        pointerEvents: 'all',
                        background: 'var(--afnm-appearancechangedialog-27-0)',
                        border: 'var(--afnm-appearancechangedialog-27-1)',
                        '&:hover': { border: '1px outset goldenrod' },
                        textShadow:
                          theme.palette.mode === 'dark'
                            ? '0 0 8px rgba(0,0,0,0.8)'
                            : '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                        color: theme.palette.mode === 'dark' ? '#d4af37' : 'white',
                        fontWeight: 600,
                        textTransform: 'none',
                        fontSize: '90%',
                      })}
                      style={cssVariableStyle({
                        '--afnm-appearancechangedialog-27-0':
                          selectedSex !== sex ? 'rgba(0,0,0,0.05)' : undefined,
                        '--afnm-appearancechangedialog-27-1':
                          selectedSex === sex ? '1px outset gold' : '1px solid transparent',
                      })}
                    >
                      {t(sexToName[sex], {}, 'sex')}
                    </GameButton>
                  ))}
                </Box>
                <Box
                  sx={(theme) => ({
                    position: 'absolute',
                    pointerEvents: 'none',
                    width: '100%',
                    height: '100%',
                    border:
                      theme.palette.mode === 'dark' ? '4px outset #8b5a2b' : '4px outset darkgrey',
                    borderRadius: '15px',
                  })}
                />
              </Box>
              <Box
                sx={[
                  {
                    position: 'absolute',
                    width: '50px',
                    height: '50px',
                    bottom: 0,
                    right: 35,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                  },
                  (theme) => ({
                    background: theme.palette.mode === 'dark' ? '#3e2723' : 'rgb(50,50,50)',
                    borderRadius: '25px',
                    border:
                      theme.palette.mode === 'dark' ? '2px outset #8b5a2b' : '2px outset darkgrey',
                    pointerEvents: 'none',
                  }),
                ]}
              >
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  {getSexIcon()}
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Bottom: Action Buttons */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <GameButton onClick={handleCancel}>{t('Cancel')}</GameButton>
          <GameButton onClick={handleConfirm} disabled={!hasChanged}>
            {t('Confirm Transformation')}
          </GameButton>
        </Box>
        {!hasChanged && (
          <Typography
            sx={{
              fontSize: '100%',
              textAlign: 'center',
              color: 'text.secondary',
              mt: 1,
            }}
          >
            {t('Select a different appearance to use the pill.')}
          </Typography>
        )}
      </Box>
    </GameDialog>
  );
};
