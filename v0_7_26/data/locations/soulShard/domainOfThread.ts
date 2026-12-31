import { GameLocation } from '../../../types';
import imageAsset from '../../../assets/locations/bg/DomainofThread.png';
import iconAsset from '../../../assets/locations/icon/DomainofThread.png';

export const domainOfThread: GameLocation = {
  name: 'Domain of Thread',
  battleArena: 'silkHall',
  description:
    'Silver threads span the space in every direction, woven into walls, floors, and the shapes of half-finished figures that twitch when you pass. Constructs sewn from layered cloth patrol corridors stitched together from bolts of silk and formation-lined fabric, their movements guided by meridian channels cut into their skin.',
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'aurora',
  music: 'SoulShard',
  ambience: 'Wind',
  position: {
    x: 0,
    y: 0,
  },
  size: 'normal',
  unlocks: [],
};
