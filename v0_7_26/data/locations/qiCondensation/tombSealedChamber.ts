import { GameLocation } from '../../../types/location';
import { tombSealedChamberName } from '../locationNames';

import bg from '../../../assets/locations/bg/tombCorridor.png';

export const tombSealedChamber: GameLocation = {
  name: tombSealedChamberName,
  battleArena: 'sealedVault',
  description:
    'A sealed chamber in the lower galleries of the Tomb of Lu Bu Lin. A privacy ward hums in the stone threshold, and the air inside is warm and close, thick with sandalwood from a clay burner set into a wall niche.',
  image: bg,
  icon: 'none',
  screenEffect: 'mist',
  music: 'Tomb',
  ambience: 'CultivationChamber',
  size: 'small',
  unlocks: [],
  position: { x: 0, y: 0 },
};
