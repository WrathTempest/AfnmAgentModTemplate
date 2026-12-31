import { GameLocation } from '../../../types';
import image from '../../../assets/screens/furnace/background.png';
import icon from '../../../assets/locations/icon/firstMountain.png';

export const furnacePagoda: GameLocation = {
  name: 'Furnace Pagoda',
  battleArena: 'inscribedForge',
  description: 'Screen for when we need a the furnace pagoda background',
  image: image,
  icon: icon,
  screenEffect: 'smoke',
  music: 'Crafting',
  ambience: 'Forge',
  position: {
    x: 0,
    y: 0,
  },
  size: 'small',
  unlocks: [],
};
