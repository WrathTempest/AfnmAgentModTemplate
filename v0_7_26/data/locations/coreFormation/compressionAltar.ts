import { GameLocation, buildingTypeToName } from '../../../types/location';

import image from '../../../assets/screens/altar/background.png';

export const compressionAltar: GameLocation = {
  name: buildingTypeToName.altar,
  battleArena: 'crystalPlane',
  description: '',
  image,
  icon: 'none',
  screenEffect: 'chromatic',
  music: 'Crypt',
  ambience: 'CultivationChamber',
  position: {
    x: 0,
    y: 0,
  },
  size: 'small',
  unlocks: [],
};
