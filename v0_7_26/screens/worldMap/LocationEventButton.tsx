import { styled } from '@mui/material';
import { locationMap } from '../../data/locations/locations';
import { GameButton } from '../../components/mui/GameButton';

const pityConditions = Object.values(locationMap)
  .flatMap((loc) => loc.events ?? [])
  .filter((e) => e.pity)
  .map((e) => e.condition);
export const allPityEventIds: readonly string[] = [...new Set(pityConditions)].sort();

export const LocationEventButton = styled(GameButton)({
  fontSize: '120%',
  whiteSpace: 'nowrap',
  minWidth: '390px',
  maxWidth: '390px',
  height: '50px',
  fontWeight: 100,
  border: '3px solid rgba(139, 115, 85, 0.6)',
  background: 'rgb(30,30,30)',
  color: 'white',
  position: 'relative',
  transform: 'translate(-10%, -50%)',
  '&:hover': {
    border: '3px solid rgba(139, 115, 85, 0.9)',
    color: 'gold',
    background: 'rgb(40,40,40)',
  },
  '&:disabled': {
    background: 'rgb(10,10,10)',
    border: '3px solid rgba(139, 115, 85, 0.4)',
  },
  pointerEvents: 'all',
});
