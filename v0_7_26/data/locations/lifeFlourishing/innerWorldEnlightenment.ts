import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/InnerWorldEnlightenment.png';
import imageAsset from '../../../assets/locations/bg/InnerWorldEnlightenment.png';

export const innerWorldEnlightenmentName = 'Inner World, Enlightenment';

export const innerWorldEnlightenment: GameLocation = {
  name: innerWorldEnlightenmentName,
  battleArena: 'grassland',
  realm: 'lifeFlourishing',
  description:
    'A pocket reality of floating islands lifted on soft cloud, every surface green with new growth. Distant peals of light wash through the cloud at intervals like slow breathing.',
  image: imageAsset,
  icon: icon,
  screenEffect: 'sun',
  music: 'SoulShard',
  ambience: 'HerbField',
  position: { x: 0, y: 0 },
  size: 'tiny',
  unlocks: [],
};
