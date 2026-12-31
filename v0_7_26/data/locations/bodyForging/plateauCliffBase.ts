import { GameLocation } from '../../../types/location';

import bg from '../../../assets/locations/bg/plateauCliffBase.png';
import icon from '../../../assets/locations/icon/cliffPlateauBase.png';
import { gaoyuPlateau } from '../meridianOpening/gaoyuPlateau';
import { plateauCliffBaseName } from '../locationNames';

export const plateauCliffBaseUnlocked = 'plateauCliffBaseUnlocked';

export const plateauCliffBase: GameLocation = {
  name: plateauCliffBaseName,
  battleArena: 'mountainPass',
  description: `At the base of the great ${gaoyuPlateau.name} cliffs, where the long stair begins, is a sheltered patch of land. The spirit beasts of the moor avoid it due to the dangers of the rare explorers from the plateau above, leaving it silent as the grave.`,
  image: bg,
  screenEffect: 'sun',
  music: 'Settingoff',
  ambience: 'Field',
  icon: icon,
  size: 'small',
  unlocks: [],
  position: { x: 3083, y: 257 },
};
