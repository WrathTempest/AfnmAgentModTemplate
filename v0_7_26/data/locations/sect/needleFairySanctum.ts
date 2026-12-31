import image from '../../../assets/locations/bg/needleFairyLoom.png';
import { GameLocation } from '../../../types/location';
import { secondMountainName } from '../locationNames';

export const needleFairySanctum: GameLocation = {
  name: 'Second Mountain - Needle Fairy Sanctum',
  displayName: secondMountainName,
  battleArena: 'silkWorkshop',
  description: '',
  image,
  icon: 'none',
  screenEffect: 'sun',
  music: 'Sect',
  ambience: 'Wind',
  size: 'small',
  position: { x: 0, y: 0 },
  unlocks: [],
  worldMap: { generation: 'ignore' },
};
