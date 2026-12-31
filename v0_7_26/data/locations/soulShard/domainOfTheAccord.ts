import { GameLocation } from '../../../types';

// Placeholder art (reuses the Shard Hollow background and icon) until bespoke
// Domain of the Accord art exists.
import imageAsset from '../../../assets/locations/bg/DomainoftheAccord.png';
import iconAsset from '../../../assets/locations/icon/DomainoftheAccord.png';

export const domainOfTheAccord: GameLocation = {
  name: 'Domain of the Accord',
  battleArena: 'mechanismFloor',
  description:
    'Broken slabs of pale stone hang in an open sky, turning slowly, their carved faces catching the light as they drift. Four kinds of qi run through the gaps between them: silver thread, refracted white, dull grey, and a hard gold. The air is thin and cold, and the longer you stand in it the heavier the weight that settles behind your eyes.',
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
