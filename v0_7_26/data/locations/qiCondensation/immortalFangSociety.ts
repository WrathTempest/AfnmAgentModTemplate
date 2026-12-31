import { GameLocation } from '../../../types';
import { immortalFangSocietyName } from '../locationNames';

import background from '../../../assets/guilds/immortalFangSocietyBg.png';

export const immortalFangSociety: GameLocation = {
  name: immortalFangSocietyName,
  battleArena: 'trainingSand',
  description: '',
  image: background,
  icon: 'none',
  screenEffect: 'dust',
  music: 'Shenhenda',
  ambience: 'SectHall',
  position: {
    x: 0,
    y: 0,
  },
  size: 'small',
  unlocks: [],
};
