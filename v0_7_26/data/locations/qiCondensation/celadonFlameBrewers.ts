import { GameLocation } from '../../../types';
import { celadonFlameBrewersName } from '../locationNames';

import background from '../../../assets/guilds/celadonFlameBrewersBg.png';
import chamber from '../../../assets/locations/bg/celadonFlameChamber.png';

export const celadonFlameBrewers: GameLocation = {
  name: celadonFlameBrewersName,
  battleArena: 'alchemyTiles',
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

export const celadonFlameChamber: GameLocation = {
  ...celadonFlameBrewers,
  name: 'Celadon Flame Brewers - Flame Chamber',
  displayName: celadonFlameBrewersName,
  image: chamber,
  screenEffect: 'forge',
  ambience: 'Campfire',
  worldMap: { generation: 'ignore' },
};
