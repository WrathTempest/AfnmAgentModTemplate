import { GameLocation } from '../../../types/location';

import bg from '../../../assets/locations/bg/InnerWorldIllusion.png';
import icon from '../../../assets/locations/icon/InnerWorldIllusion.png';

export const innerWorldIllusionName = 'Inner World, Illusion';

export const innerWorldIllusion: GameLocation = {
  name: innerWorldIllusionName,
  battleArena: 'crystalPlane',
  realm: 'lifeFlourishing',
  description:
    'A pocket reality of purple crystal and standing mirrors. Light bends between facets and every reflection rolls a beat out of phase with the next.',
  image: bg,
  icon: icon,
  screenEffect: 'aurora',
  music: 'SoulShard',
  ambience: 'Space',
  position: { x: 0, y: 0 },
  size: 'tiny',
  unlocks: [],
};
