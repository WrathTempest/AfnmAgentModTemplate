import { Box, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { navigate } from '../../../store/slices/screenSlice';
import { getPillarCreationStats } from '../../../util/getPillarCreationStats';

export const PillarCreationBodySlots: React.FC = () => {
  const playSfx = usePlaySfx();
  const dispatch = useDispatch();
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const pillarStats = getPillarCreationStats(breakthrough);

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
              width: '150px',
              height: '150px',
              borderRadius: '50%',
              background: 'rgba(0,0,0,0.4)',
              border: '1px solid rgba(255,223,0,0.3)',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              top: '0',
              left: '0',
              width: '150px',
              height: '150px',
              borderRadius: '50%',
              background: 'yellow',
              filter: 'blur(15px)',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              top: '0',
              left: '0',
              width: '150px',
              height: '150px',
              transform: 'translate(0px,0px)',
              border: '8px outset goldenrod',
              borderRadius: '50%',
              background: 'black',
              animation: 'slotpulse 2s linear infinite',

              '@keyframes slotpulse': {
                '0%': {
                  transform: 'scale3d(1,1,1)',
                  opacity: 0.6,
                },
                '100%': {
                  transform: 'scale3d(2,2,1)',
                  opacity: 0,
                },
              },
            }}
          />
          <Box
            role="button"
            tabIndex={0}
            onClick={() => {
              dispatch(navigate('pillarGrid'));
              playSfx('Stabilize');
            }}
            onMouseEnter={() => playSfx('Hover')}
            sx={{
              width: '150px',
              height: '150px',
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
                fontSize: '400%',
                lineHeight: 0,
                textShadow: '-1px 1px 0 cyan, 1px 1px 0 cyan, 1px -1px 0 cyan, -1px -1px 0 cyan',
              }}
            >
              {pillarStats.positiveStability}
            </Typography>
          </Box>
        </Box>
      </Box>
    </>
  );
};
