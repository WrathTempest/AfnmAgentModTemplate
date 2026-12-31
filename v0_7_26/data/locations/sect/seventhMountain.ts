import { GameLocation } from '../../../types';
import { nineMountainSectName, seventhMountainName } from '../locationNames';
import seventhMountainImageAsset from '../../../assets/locations/bg/seventhMountain.png';
import seventhMountainIconAsset from '../../../assets/locations/icon/seventhMountain.png';

export const seventhMountain: GameLocation = {
  name: seventhMountainName,
  battleArena: 'fallenStarRubble',
  description:
    'The seventh mountain of the Nine Mountain Sect. A powerful formation seals off all entrance to this place except to those of an elder rank. Long ago, a chunk of ancient island fell from the limits of the firmasphere to crash upon its slopes, shattering the mountain almost in half. The broken ruins that once adorned the floating island now lie scattered over the mountain, their formations still singing with power and spitting out qi that distorts reality and can slay all but the most prepared explorer.',
  image: seventhMountainImageAsset,
  icon: seventhMountainIconAsset,
  screenEffect: 'mist',
  music: 'Sect',
  ambience: 'SectHall',
  position: { x: -145, y: -70 },
  size: 'small',
  unlocks: [],
  buildings: [],
  reputationName: nineMountainSectName,
};
