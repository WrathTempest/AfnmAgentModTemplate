import { GameLocation } from '../../../../types';
import imageAsset from '../../../../assets/locations/bg/PlainsofZaoshu.png';
import iconAsset from '../../../../assets/locations/icon/PlainsofZaoshu.png';
import { patrolRoad } from './patrolRoad';

export const plainsOfZaoshu: GameLocation = {
  name: 'Plains of Zaoshu',
  battleArena: 'crackedPlain',
  description:
    'Bare and empty as far as the eye can see, the Plains of Zaoshu are a vast expanse of cracked earth and withered grass. The air is dry and still, carrying a faint scent of dust and decay. Nothing lives in these endless plains, and the only visitors it ever sees are those hurrying between the central cities and the great forest in the east.',
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'sun',
  music: 'Settingoff',
  ambience: 'Field',
  position: {
    x: 5753,
    y: -2399,
  },
  size: 'small',
  unlocks: [
    {
      condition: '1',
      location: patrolRoad,
      distance: 12,
    },
  ],
};
