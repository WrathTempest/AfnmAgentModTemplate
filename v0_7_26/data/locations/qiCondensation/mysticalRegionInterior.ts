import { GameLocation } from '../../../types';
import { mysticalRegionInteriorName } from '../locationNames';
import bg from '../../../assets/screens/mysticalRegion/blessing.png';
import icon from '../../../assets/locations/icon/tombOfLuBuLin.png';

export const mysticalRegionInterior: GameLocation = {
  name: mysticalRegionInteriorName,
  battleArena: 'sealedVault',
  description:
    'A space between the explored and defined area of the Tomb of Lu Bu Lin. Housing dangerous or unstable regions, entering areas such as these drastically increases the likelihood of never returning.',
  image: bg,
  icon: icon,
  screenEffect: 'dust',
  music: 'Tomb',
  ambience: 'Crypt',
  size: 'small',
  unlocks: [],
  buildings: [],
  position: { x: 0, y: 0 },
};
