import { Check } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { childBackgrounds } from '../../data/childBackgrounds';
import { updateChildBackground } from '../../store/slices/newGameSlice';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { BackgroundTooltip } from '../../components/tooltip/BackgroundTooltip';
import { t } from '../../util/translation';
import { ChildhoodIcon } from '../../components/game/ChildhoodIcon';
import type { PlayerEntity } from '../../types/entity';

interface NewGameChildhoodStepProps {
  player: PlayerEntity;
}

export const NewGameChildhoodStep = ({ player }: NewGameChildhoodStepProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const newGame = useSelector((state: RootState) => state.newGame);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const background = newGame.childBackground;
  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 1
        }}>
        {childBackgrounds.map((option) => (
          <GameTooltip
            key={option.name}
            provider={() => (
              <BackgroundTooltip background={option} breakthrough={breakthrough} player={player} />
            )}
          >
            <GameButton
              aria-pressed={background?.name === option.name}
              onClick={() => dispatch(updateChildBackground(option))}
              sx={{
                width: '100%',
                display: 'flex',
                justifyContent: 'flex-start',
                gap: 2,
                p: 2,
                textAlign: 'left',
                textTransform: 'none',
                fontSize: '100%',
                whiteSpace: 'normal',
                textShadow: 'none',
                '&::before, &::after': {
                  display: 'none',
                },
                '&:focus-visible': {
                  outline: '2px solid #d4af37',
                  outlineOffset: 2,
                },
                minHeight: 88,
                color: 'var(--creation-cream)',
                background:
                  'var(--creation-material), radial-gradient(ellipse at 50% 35%, #282a2a, #0b1013 85%)',
                border: '1px solid #8a724e',
                borderRadius: '4px',
                boxShadow: 'inset 0 1px #cab37614, 0 3px 8px #090d0840',
                '&:hover': {
                  backgroundColor: 'rgba(147, 104, 20, 0.18)',
                  borderColor: '#c7a554',
                  background:
                    'var(--creation-material), radial-gradient(ellipse at center, #39352a, #111619 85%)',
                  transform: 'translateY(-2px)',
                },
                '&:active': {
                  transform: 'translateY(0)',
                },
                "&[aria-pressed='true']": {
                  borderColor: '#ecc849',
                  background:
                    'var(--creation-material), radial-gradient(ellipse at top, #514322, #101518 80%)',
                  boxShadow: 'inset 0 0 0 1px #ecc849, inset 0 0 8px #efc34655, 0 0 9px #efbd4599',
                },
                '@media (prefers-reduced-motion: reduce)': {
                  '&:hover': {
                    transform: 'none',
                  },
                },
              }}
            >
              <Box
                component="span"
                sx={{
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                  width: 60,
                  height: 60,
                  border: '1px solid #92734466',
                  borderRadius: '50%',
                  backgroundColor: '#101518',
                  boxShadow: 'inset 0 0 0 3px #101518, inset 0 0 0 4px #92734422',
                }}
                style={{
                  color: background?.name === option.name ? '#ffe3a0' : 'var(--creation-gold)',
                }}
              >
                <ChildhoodIcon name={option.name} aria-hidden="true" sx={{ fontSize: 44 }} />
              </Box>
              <Box component="span" sx={{ display: 'block', flex: 1 }}>
                <Typography
                  component="span"
                  sx={{
                    display: "block",
                    fontSize: "125%",
                    fontWeight: 400
                  }}>
                  {t(option.name)}
                </Typography>
              </Box>
              <Check
                sx={{
                  flexShrink: 0,
                  color: 'secondary.main',
                }}
                style={{
                  visibility: background?.name === option.name ? 'visible' : 'hidden',
                }}
              />
            </GameButton>
          </GameTooltip>
        ))}
      </Box>
    </Box>
  );
};
