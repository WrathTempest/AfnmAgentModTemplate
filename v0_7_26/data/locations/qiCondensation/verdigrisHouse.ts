import { GameLocation } from '../../../types';
import { verdigrisHouseName } from '../locationNames';

import background from '../../../assets/locations/bg/verdigrisHouse.png';

export const verdigrisHouse: GameLocation = {
  name: verdigrisHouseName,
  battleArena: 'silkWorkshop',
  description: '',
  image: background,
  icon: 'none',
  screenEffect: 'sparkle',
  music: 'Shenhenda',
  ambience: 'SectHall',
  position: {
    x: 0,
    y: 0,
  },
  size: 'normal',
  unlocks: [],
};
