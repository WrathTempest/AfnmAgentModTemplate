import { GameLocation } from '../../../types/location';
import { tombCorridorName } from '../locationNames';

import bg from '../../../assets/locations/bg/tombCorridor.png';

export const tombCorridor: GameLocation = {
  name: tombCorridorName,
  battleArena: 'tomb',
  description:
    'A gallery corridor deep within the Tomb of Lu Bu Lin. Formation-lanterns burn low along the walls, and ancient notation covers the exposed stone in neat columns where the plaster has been cleared away.',
  image: bg,
  icon: 'none',
  screenEffect: 'dust',
  music: 'Tomb',
  ambience: 'Crypt',
  size: 'small',
  unlocks: [],
  position: { x: 0, y: 0 },
};
