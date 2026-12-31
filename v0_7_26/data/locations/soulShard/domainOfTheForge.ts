import { GameLocation } from '../../../types';
import imageAsset from '../../../assets/locations/bg/DomainoftheForge.png';
import iconAsset from '../../../assets/locations/icon/DomainoftheForge.png';

export const domainOfTheForge: GameLocation = {
  name: 'Domain of the Forge',
  battleArena: 'inscribedForge',
  description:
    'The interior of an inscribed sphere, all of its surfaces folded with formation work that converges on a raised central pillar. Half-finished armatures stand abandoned at the bench, their joints still warm. Cinders drift between the formations, kindled by qi flowing through the lock and finding nowhere to settle.',
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'forge',
  music: 'SoulShard',
  ambience: 'Forge',
  position: {
    x: 0,
    y: 0,
  },
  size: 'normal',
  unlocks: [],
};
