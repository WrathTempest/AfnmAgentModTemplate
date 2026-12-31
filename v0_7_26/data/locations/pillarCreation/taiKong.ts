import { GameLocation } from '../../../types/location';

import { taiKongExpeditionName } from '../locationNames';

import image from '../../../assets/locations/bg/taiKong.png';

export const taiKong: GameLocation = {
  name: taiKongExpeditionName,
  battleArena: 'wasteDunes',
  description:
    'A space seperate from Linghe, entered through a spatial anomaly in the Heavenly Sword Sect. Ancient treasures, lost herbs, and unknown creatures fill this space. While it may be a unmatched treasure cove, it similarly is filled with danger.',
  image: image,
  icon: 'none',
  screenEffect: 'smoke',
  music: 'Tomb',
  ambience: 'Crypt',
  size: 'small',
  unlocks: [],
  position: { x: 0, y: 0 },
};
