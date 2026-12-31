import { Check } from '@mui/icons-material';
import { Box } from '@mui/material';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import type { PlayerImageOption } from '../../util/getPlayerImages';
import { resolveImagePack } from '../../util/resolveImagePack';

interface NewGamePortraitPickerDialogProps {
  open: boolean;
  onClose: () => void;
  options: PlayerImageOption[];
  selectedImageId: string | undefined;
  title: string;
  onSelect: (imageId: string) => void;
}

export const NewGamePortraitPickerDialog = ({
  open,
  onClose,
  options,
  selectedImageId,
  title,
  onSelect,
}: NewGamePortraitPickerDialogProps) => {
  if (!open) return null;

  return (
    <GameDialog
      id="new-game-portrait-picker"
      onClose={onClose}
      title={title}
      width="lg"
      height="min(76vh, 660px)"
      removePad
      showBackdrop
      backgroundPaper={
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            borderRadius: 2,
            background: 'radial-gradient(ellipse at top, #242a2a, #101719 80%)',
            boxShadow: '0 24px 80px #0009',
          }}
        />
      }
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
          gridAutoRows: 'minmax(180px, 1fr)',
          flex: 1,
          gap: 1.5,
          overflowY: 'auto',
          minHeight: 0,
          p: { xs: 2, sm: 3 },
          pt: { xs: 6, sm: 6 },
          scrollbarWidth: 'thin',
          scrollbarColor: '#9a7c43 transparent',
          '@media (max-width: 800px)': {
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          },
          '@media (max-width: 500px)': {
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          },
        }}
      >
        {options.map((option, index) => {
          const selected = option.id === selectedImageId;
          const portrait = resolveImagePack(option.image).idle;

          return (
            <GameButton
              key={option.id}
              aria-label={`${title} ${index + 1}`}
              aria-pressed={selected}
              autoFocus={selected || (!selectedImageId && index === 0)}
              disableRipple
              onClick={() => onSelect(option.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.repeat) {
                  event.preventDefault();
                  event.currentTarget.click();
                }
              }}
              sx={{
                position: 'relative',
                minWidth: 0,
                minHeight: 0,
                p: 1,
                border: '2px solid',
                borderColor: selected ? '#e0ba57' : '#655536',
                borderRadius: 1,
                background: selected
                  ? 'radial-gradient(ellipse at 50% 40%, #51432a, #1c2321 85%)'
                  : 'radial-gradient(ellipse at 50% 40%, #303b3b, #11191c 85%)',
                boxShadow: selected ? 'inset 0 0 0 2px #e0ba5733' : 'inset 0 0 20px #0005',
                transition: 'border-color 150ms, box-shadow 150ms',
                '&::before, &::after': { display: 'none' },
                '&:hover': {
                  borderColor: '#e0ba57',
                  background: 'radial-gradient(ellipse at 50% 40%, #454735, #1c2321 85%)',
                  boxShadow: 'inset 0 0 0 2px #e0ba5733',
                },
                '&:focus-visible': {
                  outline: '2px solid #f1dfb4',
                  outlineOffset: '2px',
                },
                '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
              }}
            >
              <Box
                sx={{
                  width: '100%',
                  height: '100%',
                  overflow: 'hidden',
                }}
              >
                {portrait && (
                  <Box
                    component="img"
                    src={portrait}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      display: 'block',
                    }}
                  />
                )}
              </Box>
              {selected && (
                <Box
                  aria-hidden="true"
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    width: 28,
                    height: 28,
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: '50%',
                    background: '#e0ba57',
                    color: '#171c1b',
                    boxShadow: '0 2px 8px #0008',
                  }}
                >
                  <Check sx={{ fontSize: 20 }} />
                </Box>
              )}
            </GameButton>
          );
        })}
      </Box>
    </GameDialog>
  );
};
