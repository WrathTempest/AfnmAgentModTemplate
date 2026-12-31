import { GameLocation } from '../../../../types';

import imageAsset from '../../../../assets/locations/bg/LumenHollow.png';
import iconAsset from '../../../../assets/locations/icon/LumenHollow.png';
import { resonancePillars } from './resonancePillars';

export const lumenHollow: GameLocation = {
  name: 'Lumen Hollow',
  battleArena: 'jadeResonance',
  description:
    'The ancient Jade Serpent sect heart, now long abandoned. The great pagodas and vaults lie ruined, partially collapsed down into the chasm of the Yu Mai mine below. What remains is now a settlement of the Tianglong, bloom-touched but tentatively hanging onto their sanity in the face of the jade corruption constantly seeping up from below.',
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'jadeForest',
  music: 'JadeForest',
  ambience: 'Forest',
  position: { x: 11013, y: -3339 },
  size: 'large',
  unlocks: [...resonancePillars.map((e) => ({ condition: '0', location: e, distance: 3 }))],
};
