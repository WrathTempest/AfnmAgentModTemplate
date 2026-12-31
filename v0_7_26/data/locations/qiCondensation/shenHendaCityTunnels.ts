import { GameLocation } from '../../../types/location';
import { shenHendaCityTunnelsName } from '../locationNames';

import bg from '../../../assets/locations/bg/shenHendaCityTunnels.png';

export const shenHendaCityTunnels: GameLocation = {
  name: shenHendaCityTunnelsName,
  battleArena: 'serviceAlley',
  description:
    'A winding network of ancient tunnels that wind deep beneath the streets of Shen Henda. All manner of lost and forgotten things lurk within.',
  image: bg,
  icon: 'none',
  screenEffect: 'smoke',
  music: 'Shenhenda',
  ambience: 'StoneVault',
  size: 'small',
  unlocks: [],
  position: { x: 0, y: 0 },
};
