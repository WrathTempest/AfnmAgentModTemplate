import { GameLocation } from '../../../types';
import image from '../../../assets/locations/bg/heavyMist.png';
import icon from '../../../assets/locations/icon/firstMountain.png';

// Event-only backdrop for passages between the Trials of Worthiness arenas.
export const heavyMist: GameLocation = {
  name: 'Heavy Mist',
  battleArena: 'woodland',
  description: '',
  image,
  icon,
  screenEffect: 'mist',
  music: 'Sect',
  ambience: 'Wind',
  position: { x: 0, y: 0 },
  size: 'small',
  unlocks: [],
};
