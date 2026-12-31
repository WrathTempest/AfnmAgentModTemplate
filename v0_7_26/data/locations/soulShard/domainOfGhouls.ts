import { GameLocation } from '../../../types';
import imageAsset from '../../../assets/locations/bg/DomainofGhouls.png';
import iconAsset from '../../../assets/locations/icon/DomainofGhouls.png';

export const domainOfGhouls: GameLocation = {
  name: 'Domain of Ghouls',
  battleArena: 'cavern',
  description:
    'An endless expanse filled with screaming dying throes, echoing out from all directions. No meaningful landmarks or terrain exist to make this possible, resulting in a harrowing and horrifying sensation.',
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'dust',
  music: 'SoulShard',
  ambience: 'Space',
  position: {
    x: 0,
    y: 0,
  },
  size: 'normal',
  unlocks: [],
};
