import { GameLocation } from '../../../types/location';
import { linReceptionHallName } from '../locationNames';

import bg from '../../../assets/locations/bg/linReception.png';

export const linReceptionHall: GameLocation = {
  name: linReceptionHallName,
  battleArena: 'receptionHall',
  description:
    'The formal reception hall of the Lin family compound. Carved pillars frame a hall wide enough to seat a hundred guests, and silk banners bearing the Lin crest hang from the ceiling beams.',
  image: bg,
  icon: 'none',
  screenEffect: 'sparkle',
  music: 'Shenhenda',
  ambience: 'SectHall',
  size: 'small',
  unlocks: [],
  position: { x: 0, y: 0 },
};
