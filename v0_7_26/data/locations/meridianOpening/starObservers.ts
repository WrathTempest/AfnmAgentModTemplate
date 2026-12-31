import { GameLocation } from '../../../types';
import { starObserversName } from '../locationNames';
import { tr } from '../../../util/translation';
import background from '../../../assets/locations/bg/starObserversBG.png';

export const starObservers: GameLocation = {
  name: starObserversName,
  battleArena: 'starstone',
  displayName: tr('Star Observers', {}, 'location'),
  description: '',
  image: background,
  icon: 'none',
  screenEffect: 'dust',
  music: 'Observatory',
  ambience: 'SectHall',
  position: {
    x: 0,
    y: 0,
  },
  size: 'small',
  unlocks: [],
};
