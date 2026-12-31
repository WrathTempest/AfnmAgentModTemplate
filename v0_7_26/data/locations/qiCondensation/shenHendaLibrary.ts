import { GameLocation } from '../../../types/location';

import image from '../../../assets/screens/library/background.png';
import { shenHendaLibraryName } from '../locationNames';

export const shenHendaLibrary: GameLocation = {
  name: shenHendaLibraryName,
  battleArena: 'archiveFloor',
  description:
    'The great archives of the lower city of Shen Henda. Contained within are tens of thousand of books, all carefully maintained to preserve the eons of knowledge contained within.',
  image: image,
  icon: 'none',
  screenEffect: 'dust',
  music: 'Shenhenda',
  ambience: 'SectHall',
  size: 'small',
  unlocks: [],
  position: { x: 0, y: 0 },
};
