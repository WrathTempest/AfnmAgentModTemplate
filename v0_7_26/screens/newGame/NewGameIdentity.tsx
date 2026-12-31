import {
  FemaleOutlined,
  MaleOutlined,
  KeyboardArrowLeft,
  KeyboardArrowRight,
  Shuffle,
  Upload,
} from '@mui/icons-material';
import { Box, TextField } from '@mui/material';
import { useContext, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { PlayerEntity, sexes, sexToName } from '../../types/entity';
import {
  updateForename,
  updateCustomImages,
  updateImageId,
  updateSex,
  updateSurname,
} from '../../store/slices/newGameSlice';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { GameButton } from '../../components/mui/GameButton';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { getPlayerImageOptions } from '../../util/getPlayerImages';
import { PlayerImageComponent } from '../../components/game/PlayerImageComponent';
import { generateChineseName } from '../../util/generateChineseName';
import { t } from '../../util/translation';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { NewGamePortraitPickerDialog } from './NewGamePortraitPickerDialog';

interface NewGameIdentityProps {
  previewPlayer: PlayerEntity;
  nobleSurname: boolean;
  onOpenImageDialog: () => void;
}

export const NewGameIdentity = ({
  previewPlayer,
  nobleSurname,
  onOpenImageDialog,
}: NewGameIdentityProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const newGame = useSelector((state: RootState) => state.newGame);
  const [portraitPickerOpen, setPortraitPickerOpen] = useState(false);
  const { appendLegacyPlayerImages } = useContext(GameSettings);
  const imageOptions = useMemo(
    () => getPlayerImageOptions(newGame.sex, appendLegacyPlayerImages),
    [newGame.sex, appendLegacyPlayerImages],
  );
  const selectedImageIndex = Math.max(
    0,
    imageOptions.findIndex((option) => option.id === newGame.imageId),
  );
  const customPortrait = Boolean(newGame.customImagePath || newGame.customImages?.idle);
  const changePortrait = (direction: number) => {
    const option =
      imageOptions[(selectedImageIndex + direction + imageOptions.length) % imageOptions.length];
    if (option) dispatch(updateImageId(option.id));
  };
  const selectPortrait = (imageId: string) => {
    if (customPortrait) dispatch(updateCustomImages(undefined));
    dispatch(updateImageId(imageId));
    setPortraitPickerOpen(false);
    playSfx('Select');
  };
  useEffect(() => {
    if (!imageOptions.some((option) => option.id === newGame.imageId)) {
      const first = imageOptions[0];
      if (first) dispatch(updateImageId(first.id));
    }
  }, [dispatch, imageOptions, newGame.imageId]);
  return (
    <Box
      component="aside"
      aria-label={t('Character')}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
        minWidth: 0,
        overflow: 'visible',
        pr: 3,
        '& > div:first-child > button': {
          borderRadius: '50%',
          width: '42px',
          height: '42px',
          background: 'radial-gradient(ellipse at top, #453924, #1c2019 80%)',
          borderColor: '#b18c49',
        },
        scrollbarWidth: 'thin',
        scrollbarColor: '#9a7c43 transparent',
      }}
    >
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          pt: 1,
          '& .MuiOutlinedInput-root': {
            color: 'var(--creation-cream)',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: 'rgba(241, 223, 180, 0.55)',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: 'var(--creation-cream)',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: 'var(--creation-gold)',
            },
            '&.Mui-error .MuiOutlinedInput-notchedOutline': {
              borderColor: '#ffb4a6',
            },
          },
          '& .MuiInputLabel-root': {
            color: 'var(--creation-muted)',
            '&.Mui-focused': {
              color: 'var(--creation-gold)',
            },
            '&.Mui-error': {
              color: '#ffb4a6',
            },
          },
          '& .MuiInputBase-input::placeholder': {
            color: 'var(--creation-muted)',
            opacity: 1,
          },
        }}>
        <TextField
          fullWidth
          variant="outlined"
          label={t('Forename')}
          placeholder={t('Enter forename...')}
          slotProps={{ inputLabel: { shrink: true } }}
          color="secondary"
          sx={{ '& .MuiInputBase-input': { color: 'var(--creation-cream)' } }}
          value={newGame.forename}
          onChange={(event) => dispatch(updateForename(event.target.value))}
        />
        <TextField
          fullWidth
          variant="outlined"
          label={t('Surname')}
          placeholder={t('Enter surname...')}
          slotProps={{ inputLabel: { shrink: true } }}
          color="secondary"
          sx={{ '& .MuiInputBase-input': { color: 'var(--creation-cream)' } }}
          value={newGame.surname}
          error={nobleSurname}
          onChange={(event) => dispatch(updateSurname(event.target.value))}
        />
        <Box>
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{t('Generate Random Name')}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <GameIconButton
              sx={{
                position: 'absolute',
                top: '50%',
                right: 0,
                zIndex: 1,
                transform: 'translate(40%, -50%)',
              }}
              aria-label={t('Generate Random Name')}
              onClick={() => {
                const name = generateChineseName();
                dispatch(updateForename(name.forename));
                dispatch(updateSurname(name.surname));
              }}
            >
              <Shuffle />
            </GameIconButton>
          </GameTooltip>
        </Box>
      </Box>
      <Box sx={{
        flexGrow: 1
      }} />
      <Box
        sx={{
          display: 'flex',
          position: 'relative',
          aspectRatio: '1 / 1',
          width: '100%',
          overflow: 'visible',
          justifyContent: 'center',
          alignItems: 'flex-end',
        }}
      >
        <Box
          sx={{
            width: '100%',
            aspectRatio: '1',
            flexShrink: '0',
            position: 'relative',
            overflow: 'visible',
            borderRadius: '50%',
            border: 'none',
            background: 'radial-gradient(ellipse, #1b2024 0%, #080c10 70%)',
            boxShadow: 'inset 0 0 40px #080d09, 0 12px 30px #111713',
            '&::before': {
              content: "''",
              position: 'absolute',
              inset: '0',
              border: '3px double #c58e3e',
              borderRadius: '50%',
              maskImage:
                'conic-gradient( #000 0deg 82deg, transparent 82deg 98deg, #000 98deg 262deg, transparent 262deg 278deg, #000 278deg 360deg )',
              pointerEvents: 'none',
              zIndex: '0',
            },
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              bottom: '3px',
              left: '3px',
              width: 'calc(100% - 6px)',
              height: '108%',
              zIndex: '1',
              overflow: 'hidden',
              borderRadius: '0 0 50% 50% / 0 0 43% 43%',
              cursor: 'pointer',
              '&:focus-visible': {
                outline: '2px solid var(--creation-gold)',
                outlineOffset: '-4px',
              },
            }}
            role="button"
            tabIndex={0}
            aria-label={t('Choose a portrait')}
            aria-haspopup="dialog"
            onClick={() => {
              setPortraitPickerOpen(true);
              playSfx('Select');
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                setPortraitPickerOpen(true);
                playSfx('Select');
              }
            }}
          >
            <PlayerImageComponent
              player={previewPlayer}
              size="100%"
              disableEquipmentRender
              disableBreathing
            />
          </Box>
          {!customPortrait && (
            <>
              <GameIconButton
                aria-label={t('Previous portrait')}
                onClick={() => changePortrait(-1)}
                sx={{
                  '&::before, &::after': {
                    display: 'none',
                  },
                  position: 'absolute',
                  left: '-28px',
                  width: '56px',
                  height: '56px',
                  color: '#f2c94f',
                  border: 'none',
                  background: 'transparent',
                  boxShadow: 'none',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  padding: '0',
                  borderRadius: '50%',
                  zIndex: '2',
                  '&:hover': {
                    borderColor: '#d4af37',
                    boxShadow: 'none',
                    background: '#b58c2722',
                    color: '#ffe699',
                  },
                  '& .MuiSvgIcon-root': {
                    fontSize: '48px',
                  },
                  '& canvas': {
                    display: 'none',
                  },
                }}
              >
                <KeyboardArrowLeft />
              </GameIconButton>
              <GameIconButton
                aria-label={t('Next portrait')}
                onClick={() => changePortrait(1)}
                sx={{
                  '&::before, &::after': {
                    display: 'none',
                  },
                  position: 'absolute',
                  right: '-28px',
                  width: '56px',
                  height: '56px',
                  color: '#f2c94f',
                  border: 'none',
                  background: 'transparent',
                  boxShadow: 'none',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  padding: '0',
                  borderRadius: '50%',
                  zIndex: '2',
                  '&:hover': {
                    borderColor: '#d4af37',
                    boxShadow: 'none',
                    background: '#b58c2722',
                    color: '#ffe699',
                  },
                  '& .MuiSvgIcon-root': {
                    fontSize: '48px',
                  },
                  '& canvas': {
                    display: 'none',
                  },
                }}
              >
                <KeyboardArrowRight />
              </GameIconButton>
            </>
          )}
        </Box>
      </Box>
      <Box
        sx={{
          display: "flex",
          position: "relative",
          px: 3,
          mt: '-45px',
          zIndex: 1
        }}>
        <GameIconButton
          sx={{
            position: 'absolute',
            left: '-14px',
            bottom: 0,
            zIndex: 1,
            width: '64px',
            height: '64px',
            transform: 'translateX(-20%)',
          }}
          aria-label={customPortrait ? t('Manage Custom Images') : t('Upload Custom Images')}
          onClick={onOpenImageDialog}
        >
          <Upload />
        </GameIconButton>
        {sexes.map((sex) => (
          <GameButton
            key={sex}
            aria-pressed={newGame.sex === sex}
            selected={newGame.sex === sex}
            onClick={() => {
              dispatch(updateSex(sex));
              const options = getPlayerImageOptions(sex, appendLegacyPlayerImages);
              const option = options[Math.min(selectedImageIndex, options.length - 1)];
              if (option) dispatch(updateImageId(option.id));
            }}
            sx={{
              display: 'flex',
              justifyContent: 'center',
              textTransform: 'none',
              fontSize: '100%',
              width: 'auto',
              py: 0.7,
              px: 2,
              flexGrow: 1,
              flexBasis: 0,
              '&[aria-pressed]': {
                transition: 'none',
              },
            }}
          >
            {t(sexToName[sex], {}, 'sex')}
          </GameButton>
        ))}
        <Box
          sx={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            width: '64px',
            height: '64px',
            flexShrink: '0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0',
            borderRadius: '50%',
            border: '2px solid #b88748',
            background: '#38241d',
            color: '#e3bd56',
            boxShadow: '0 3px 8px #080c0955',
            zIndex: '1',
            marginLeft: '0',
            transform: 'translateX(20%)',
          }}
          aria-hidden="true"
        >
          {newGame.sex === 'female' ? <FemaleOutlined /> : <MaleOutlined />}
        </Box>
      </Box>
      <Box sx={{
        flexGrow: 1
      }} />
      <NewGamePortraitPickerDialog
        open={portraitPickerOpen}
        onClose={() => setPortraitPickerOpen(false)}
        options={imageOptions}
        selectedImageId={customPortrait ? undefined : newGame.imageId}
        title={t('Choose a portrait')}
        onSelect={selectPortrait}
      />
    </Box>
  );
};
