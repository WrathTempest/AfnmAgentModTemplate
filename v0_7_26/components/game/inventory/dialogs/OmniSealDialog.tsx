import { recordItemUse } from '../../../../util/activityMetrics';
import { Box, Typography } from '@mui/material';
import { setInHouse } from '../../../../store/slices/houseSlice';
import { changeCurrentLocation } from '../../../../store/slices/locationSlice';
import { navigate } from '../../../../store/slices/screenSlice';
import { t } from '../../../../util/translation';
import { AppDispatch } from '../../../../store';
import { useDispatch } from 'react-redux';
import { useGameFlags } from '../../../hooks/useGameFlags';
import { useUnlockedLocations } from '../../../hooks/useUnlockedLocations';
import { usePlaySfx } from '../../../audio/usePlaySfx';
import { getUnlockedOmniDestinations } from '../../../../util/getUnlockedOmniDestinations';

interface OmniSealProps {
  itemName: string;
  usageRestricted: boolean;
  setResult;
}

export const OmniSealDialog: React.FC<OmniSealProps> = (props) => {
  const { flags } = useGameFlags();
  const { get: getUnlockedLocations } = useUnlockedLocations();
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();

  const { locations: unlockedLocations } = getUnlockedLocations();
  const omniDestinations = getUnlockedOmniDestinations(unlockedLocations, flags);

  return (
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
      }}
    >
      {omniDestinations.map((home) => (
        <Box
          key={home.name}
          sx={{
            display: 'flex',
            flexDirection: 'row',
          }}
        >
          <Box
            role="button"
            tabIndex={0}
            onClick={() => {
              dispatch(navigate('map'));
              dispatch(setInHouse(false));
              dispatch(changeCurrentLocation(home.name));
              recordItemUse({ name: props.itemName, kind: 'transport_seal' });

              props.setResult(
                <Typography
                  sx={{
                    fontSize: '150%',
                  }}
                >
                  {t('Arrived at {destination}', { destination: home.name })}
                </Typography>,
              );
            }}
            className="nodrag"
            onMouseEnter={() => {
              playSfx('Hover');
            }}
            sx={{
              my: '10px',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              border: '4px solid rgba(139, 115, 85, 0.6)',

              background: `
          radial-gradient(circle at 30% 30%, rgba(255, 248, 220, 0.15) 0%, transparent 40%),
          radial-gradient(circle, rgba(245, 235, 210, 0.9) 0%, rgba(218, 200, 170, 0.85) 40%, rgba(189, 168, 135, 0.8) 70%)
        `,

              borderRadius: '50%',
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2), 0 2px 8px rgba(0,0,0,0.3)',
              position: 'relative',

              '&::before': {
                content: '""',
                position: 'absolute',
                inset: '-2px',
                borderRadius: '50%',
                background:
                  'linear-gradient(45deg, transparent, rgba(255, 248, 220, 0.3), transparent)',
              },

              '&:hover': {
                border: '4px solid rgba(139, 115, 85, 1)',
                boxShadow:
                  'inset 0 2px 8px rgba(0,0,0,0.3), 0 6px 16px rgba(0,0,0,0.5), 0 0 25px rgba(139, 115, 85, 0.4)',
              },
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <Box
                sx={{
                  height: 120 + 'px',
                  width: 120 + 'px',
                  position: 'relative',
                }}
              >
                <Box
                  aria-hidden="true"
                  component="img"
                  src={home.icon}
                  sx={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    borderRadius: '50%',
                    userSelect: 'none',
                    pointerEvents: 'none',
                    filter: 'sepia(0.2) contrast(1.1)',
                    opacity: 0.95,
                  }}
                />
              </Box>
            </Box>
          </Box>
          <Box
            sx={{
              display: 'flex',
              alignSelf: 'center',
              ml: '15px',
            }}
          >
            <Typography
              id="locationName"
              sx={{
                fontWeight: 600,
                fontSize: '120%',
                fontFamily: 'fancyFont',
                whiteSpace: 'nowrap',
                zIndex: 1000,
                letterSpacing: '0.05em',
              }}
            >
              {t('Travel to {location}', { location: home.displayName ?? home.name })}
            </Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
};
