import { GameLocation } from '../../../types/location';

import bg from '../../../assets/locations/bg/sixthMountain.png';
import icon from '../../../assets/locations/icon/sixthMountain.png';
import { sixthMountainName, nineMountainSectName } from '../locationNames';

export const sixthMountain: GameLocation = {
  name: sixthMountainName,
  battleArena: 'archiveFloor',
  description:
    "The sixth mountain of the Nine Mountain Sect. Its slopes are reserved for the sect's elders, who keep their council in a hall built over the archives and the sealed reliquary. Here the sect stores its records, alongside the oldest and most dangerous of its treasures.",
  image: bg,
  icon,
  screenEffect: 'mist',
  music: 'Sect',
  ambience: 'SectHall',
  position: { x: -558, y: 93 },
  size: 'small',
  unlocks: [],
  buildings: [],
  reputationName: nineMountainSectName,
};
