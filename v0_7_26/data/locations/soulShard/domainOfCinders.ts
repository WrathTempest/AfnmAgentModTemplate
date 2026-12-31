import { GameLocation } from '../../../types';
import imageAsset from '../../../assets/locations/bg/DomainofCinders.png';
import iconAsset from '../../../assets/locations/icon/DomainofCinders.png';

export const domainOfCinders: GameLocation = {
  name: 'Domain of Cinders',
  battleArena: 'cinderField',
  description:
    'An eternal land of fire and flames. Every surface shifts and warps, flickering with the shifting chaos of an ever-burning inferno. The heat, however, is not oppressive, for the flames burn even that.',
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
