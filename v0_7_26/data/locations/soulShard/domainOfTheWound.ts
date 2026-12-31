import { GameLocation } from '../../../types';
import imageAsset from '../../../assets/locations/bg/DomainoftheWound.png';
import iconAsset from '../../../assets/locations/icon/DomainoftheWound.png';

export const domainOfTheWound: GameLocation = {
  name: 'Domain of the Wound',
  battleArena: 'bloodMire',
  description:
    'A land of shadow and blood. Blackness, thick and all encompassing, stretches in all directions, broken only by shining pillars of ruby or gold that pierce its all-encompassing darkness. The ground beneath your feet is soft and yielding, and the air is thick with the scent of iron.',
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'smoke',
  music: 'SoulShard',
  ambience: 'Crypt',
  position: {
    x: 0,
    y: 0,
  },
  size: 'normal',
  unlocks: [],
};
