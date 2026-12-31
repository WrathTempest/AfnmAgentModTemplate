import { GameLocation } from '../../../types/location';
import { linGardenTerraceName } from '../locationNames';

import bg from '../../../assets/locations/bg/linGarden.png';

export const linGardenTerrace: GameLocation = {
  name: linGardenTerraceName,
  battleArena: 'herbBeds',
  description:
    'A walled garden terrace within the Lin family compound. Stone paths wind between pruned plum trees and ornamental pools, and the air carries the faint sweetness of night-blooming jasmine.',
  image: bg,
  icon: 'none',
  screenEffect: 'driftingLeaves',
  music: 'Shenhenda',
  ambience: 'Spring',
  size: 'small',
  unlocks: [],
  position: { x: 0, y: 0 },
};
