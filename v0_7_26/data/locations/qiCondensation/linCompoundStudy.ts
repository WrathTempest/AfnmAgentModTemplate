import { GameLocation } from '../../../types/location';
import { linCompoundStudyName } from '../locationNames';

import bg from '../../../assets/locations/bg/linStudy.png';

export const linCompoundStudy: GameLocation = {
  name: linCompoundStudyName,
  battleArena: 'archiveFloor',
  description:
    'The private study at the heart of the Lin family compound in Shen Henda City. Lacquered shelves hold jade scroll cases and bound formation manuscripts, and latticed windows open onto a garden terrace where the polished stone floor catches the light.',
  image: bg,
  icon: 'none',
  screenEffect: 'sparkle',
  music: 'Shenhenda',
  ambience: 'SectHall',
  size: 'small',
  unlocks: [],
  position: { x: 0, y: 0 },
};
