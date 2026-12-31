import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/InnerWorldFate.png';
import imageAsset from '../../../assets/locations/bg/InnerWorldFate.png';

export const innerWorldFateName = 'Inner World, Fate';

export const innerWorldFate: GameLocation = {
  name: innerWorldFateName,
  battleArena: 'shadowClay',
  realm: 'lifeFlourishing',
  description:
    'A pocket reality of tangled flesh and shimmering vines arcing over deep chasms. Pulse lights move along the vines in slow strokes that match the rhythm of your own.',
  image: imageAsset,
  icon: icon,
  screenEffect: 'fireflies',
  music: 'SoulShard',
  ambience: 'Crypt',
  position: { x: 0, y: 0 },
  size: 'tiny',
  unlocks: [],
};
