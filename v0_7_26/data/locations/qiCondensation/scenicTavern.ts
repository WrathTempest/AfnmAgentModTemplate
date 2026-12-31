import { GameLocation } from '../../../types/location';
import { scenicTavernName } from '../locationNames';

import icon from '../../../assets/locations/icon/jiaoRestStop.png';
import bg from '../../../assets/locations/bg/scenicTavern.png';

export const scenicTavern: GameLocation = {
  name: scenicTavernName,
  battleArena: 'timberHall',
  description:
    'A rest stop at the roughly half-way point along the long road between Shen Henda City and the Nine Mountain Sect. Due to the constant stream of traders, it contains a thriving market and acts as a viable source of income for wandering cultivators.',
  image: bg,
  icon: icon,
  screenEffect: 'dust',
  music: 'Reststop',
  ambience: 'Tavern',
  size: 'small',
  unlocks: [],
  buildings: [],
  position: { x: 0, y: 0 },
};
