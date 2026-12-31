import { Box } from '@mui/material';
import { useDispatch } from 'react-redux';
import { LocationCharacterRail } from '../../components/game/LocationCharacterRail';
import { GameIconButton } from '../../components/mui/GameIconButton';
import type { AppDispatch } from '../../store';
import { setSelectedLocation } from '../../store/slices/selectedLocationSlice';
import type { GameLocation } from '../../types';
import { t } from '../../util/translation';

interface LocationNeighboursProps {
  neighbours: GameLocation[];
  currentLocation: string;
  hasEvents: (location: GameLocation) => boolean;
  onTravel: (location: GameLocation) => void;
}

export function LocationNeighbours({
  neighbours,
  currentLocation,
  hasEvents,
  onTravel,
}: LocationNeighboursProps) {
  const dispatch = useDispatch<AppDispatch>();

  if (neighbours.length < 2) return null;

  return (
    <LocationCharacterRail count={neighbours.length} side="right">
      <Box id="locationNeighbourList" sx={{ display: 'flex', flexDirection: 'column' }}>
        {neighbours.map((location) => (
          <GameIconButton
            key={location.name}
            disabled={location.name === currentLocation}
            aria-label={t(location.displayName ?? location.name)}
            tooltip={t(location.displayName ?? location.name)}
            onClick={() => dispatch(setSelectedLocation(location.name))}
            onContextMenu={(event) => {
              event.preventDefault();
              if (location.name !== currentLocation) onTravel(location);
            }}
            sx={{ width: 85, height: 85, minWidth: 85, p: 0, position: 'relative' }}
          >
            <Box
              component="img"
              src={location.icon}
              alt=""
              sx={{ width: '100%', height: '100%', objectFit: 'contain', pointerEvents: 'none' }}
            />
            {hasEvents(location) && (
              <Box
                component="span"
                aria-hidden="true"
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 10,
                  zIndex: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 22,
                  height: 22,
                  border: '1px solid #f4d889',
                  borderRadius: '50%',
                  backgroundColor: '#b3261e',
                  fontSize: 18,
                  fontWeight: 700,
                  lineHeight: 1,
                  color: '#fff',
                  textShadow: '1px 1px 2px #000',
                  boxShadow: '0 1px 4px #000',
                  pointerEvents: 'none',
                }}
              >
                {t('!')}
              </Box>
            )}
          </GameIconButton>
        ))}
      </Box>
    </LocationCharacterRail>
  );
}
