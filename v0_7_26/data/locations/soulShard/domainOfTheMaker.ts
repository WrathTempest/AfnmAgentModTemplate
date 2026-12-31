import { GameLocation } from '../../../types';
import imageAsset from '../../../assets/locations/bg/DomainoftheMaker.png';
import iconAsset from '../../../assets/locations/icon/DomainoftheMaker.png';

export const domainOfTheMaker: GameLocation = {
  name: 'Domain of the Maker',
  battleArena: 'grassland',
  description:
    'A green world that stops fades to bare grey in the far distance. Small shapes move through the grass and watch with bright eyes, their grey bodies half-set and running as if made of dissolving paint.',
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'driftingLeaves',
  music: 'SoulShard',
  ambience: 'Wind',
  position: {
    x: 0,
    y: 0,
  },
  size: 'normal',
  unlocks: [],
};
