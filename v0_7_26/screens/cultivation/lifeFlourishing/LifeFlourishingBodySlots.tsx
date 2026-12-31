import { Box, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { navigate } from '../../../store/slices/screenSlice';
import { lifeformMap } from '../../../data/life/forms/forms';
import { realmToTier } from '../../../types/realm';
import { t } from '../../../util/translation';

export const LifeFlourishingBodySlots: React.FC = () => {
  const playSfx = usePlaySfx();
  const dispatch = useDispatch();

  const _evokedFigmentId = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.evokedFigmentId,
  );
  const storedFigment = useSelector((state: RootState) =>
    state.breakthrough.lifeFlourishing?.storedFigments?.find(
      (f) => f.id === state.breakthrough.lifeFlourishing?.evokedFigmentId,
    ),
  );

  const _getTierText = (): string => {
    if (!storedFigment || !storedFigment.primarySpecies) {
      return '-';
    }

    const lifeform = lifeformMap[storedFigment.primarySpecies];
    if (!lifeform) {
      return '-';
    }

    return realmToTier[lifeform.realm];
  };

  return (
    <>
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <Box
          sx={{
            alignSelf: 'center',
            position: 'relative',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: '0',
              left: '0',
              width: '75px',
              height: '75px',
              transform: 'translate(0px,0px)',
              border: '8px outset goldenrod',
              borderRadius: '50%',
              background: 'black',
              animation: 'slotpulse 2s linear infinite',

              '@keyframes slotpulse': {
                '0%': {
                  transform: 'scale(0.1)',
                  opacity: 0.6,
                },
                '100%': {
                  transform: 'scale(2,2)',
                  opacity: 0,
                },
              },
            }}
          />

          <Box
            role="button"
            tabIndex={0}
            onClick={() => {
              dispatch(navigate('lifeScreen'));
              playSfx('Stabilize');
            }}
            onMouseEnter={() => playSfx('Hover')}
            sx={{
              width: '75px',
              height: '75px',
              display: 'flex',
              justifyContent: 'center',
              transform: 'translate(0px,0px)',
              border: '8px outset goldenrod',
              borderRadius: '50%',
              background: 'black',
              cursor: 'pointer',

              '&:hover': {
                border: '8px outset gold',
                background: 'rgb(25,25,25)',
              },
            }}
          >
            <Typography
              sx={{
                fontFamily: 'fancyFont',
                alignSelf: 'center',
                color: 'white',
                fontSize: '100%',
                lineHeight: 0,
                textShadow: '-1px 1px 0 cyan, 1px 1px 0 cyan, 1px -1px 0 cyan, -1px -1px 0 cyan',
              }}
            >
              {t('Enter')}
            </Typography>
          </Box>
        </Box>
      </Box>
    </>
  );
};
