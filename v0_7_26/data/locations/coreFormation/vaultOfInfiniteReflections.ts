import { GameLocation } from '../../../types';
import { tr } from '../../../util/translation';

import image from '../../../assets/screens/research/background.png';
import { wastelandWorkshop } from './wastelandWorkshop';
import { vaultOfInfiniteReflectionsName } from '../locationNames';

export const vaultOfInfiniteReflections: GameLocation = {
  name: vaultOfInfiniteReflectionsName,
  battleArena: 'crystalPlane',
  displayName: tr('Vault of Infinite Reflections', {}, 'location'),
  description: '',
  image,
  icon: image,
  screenEffect: 'dust',
  music: wastelandWorkshop.music,
  ambience: 'CultivationChamber',
  position: {
    x: 0,
    y: 0,
  },
  size: 'tiny',
  unlocks: [],
};
