import { styled } from '@mui/material';
import { GameIconButton } from './GameIconButton';

export const PlayerButton = styled(GameIconButton)({
  position: 'absolute',
  transform: 'translate3d(-50%, -50%, 0)',
  userSelect: 'none',
  overflow: 'visible',
  color: 'gold',
  // Keep outer action buttons above companion indicators that wrap around
  // the player portrait (otherwise the 3rd companion overlaps the inventory
  // button and the 5th overlaps the settings button).
  zIndex: 1,
});
