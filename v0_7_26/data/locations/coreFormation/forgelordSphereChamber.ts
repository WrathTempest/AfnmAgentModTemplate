import image from '../../../assets/locations/bg/forgelordSphere.png';
import { GameLocation } from '../../../types/location';
import { wastelandWorkshopName } from '../locationNames';

export const forgelordSphereChamber: GameLocation = {
  name: 'Wasteland Workshop - Sphere Chamber',
  displayName: wastelandWorkshopName,
  battleArena: 'furnaceHall',
  description: '',
  image,
  icon: 'none',
  screenEffect: 'dust',
  music: 'Reststop',
  ambience: 'Space',
  size: 'small',
  position: { x: 0, y: 0 },
  unlocks: [],
  worldMap: { generation: 'ignore' },
};
