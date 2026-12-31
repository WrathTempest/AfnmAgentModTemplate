import { GameLocation } from '../../../../types';
import {
  arrivalZoneName,
  collapsedCourtyardName,
  exitArrayName,
  feralHerdName,
  stiflingAbhorrentName,
  unmatchedPresenceName,
  unstableRiftName,
} from './universalNames';

import arrivalZoneBG from '../../../../assets/expedition/backgrounds/arrivalZoneBG.png';
import exitArrayBG from '../../../../assets/expedition/backgrounds/exitArrayBG.png';
import extractBG from '../../../../assets/expedition/backgrounds/extractBG.png';
import courtyardBG from '../../../../assets/expedition/backgrounds/collapsedCourtyardBG.png';
import feralHerdBG from '../../../../assets/expedition/backgrounds/feralHerdBG.png';
import abhorrentBG from '../../../../assets/expedition/backgrounds/abhorrentBG.png';
import challengeBG from '../../../../assets/expedition/backgrounds/unmatchedPresenceBG.png';

const locationBase: GameLocation = {
  name: '',
  description: '',
  image: 'none',
  icon: 'none',
  screenEffect: 'mist',
  music: 'Expedition',
  ambience: 'Crypt',
  position: {
    x: 0,
    y: 0,
  },
  size: 'normal',
  unlocks: [],
};

export const arrivalZoneLocation: GameLocation = {
  ...locationBase,
  name: arrivalZoneName,
  battleArena: 'qitherBed',
  image: arrivalZoneBG,
};

export const exitArrayLocation: GameLocation = {
  ...locationBase,
  name: exitArrayName,
  battleArena: 'floatingRuins',
  image: exitArrayBG,
};

export const unstableRiftLocation: GameLocation = {
  ...locationBase,
  name: unstableRiftName,
  battleArena: 'spatialGlass',
  image: extractBG,
};

export const collapsedCourtyardLocation: GameLocation = {
  ...locationBase,
  name: collapsedCourtyardName,
  battleArena: 'ruinedMasonry',
  image: courtyardBG,
};

export const feralHerdLocation: GameLocation = {
  ...locationBase,
  name: feralHerdName,
  battleArena: 'orchardSoil',
  image: feralHerdBG,
};

export const stiflingAbhorrentLocation: GameLocation = {
  ...locationBase,
  name: stiflingAbhorrentName,
  battleArena: 'dryScrub',
  image: abhorrentBG,
};

export const unmatchedPresenceLocation: GameLocation = {
  ...locationBase,
  name: unmatchedPresenceName,
  battleArena: 'summitScree',
  image: challengeBG,
};

export const universalLocations = [
  arrivalZoneLocation,
  exitArrayLocation,
  unstableRiftLocation,
  collapsedCourtyardLocation,
  feralHerdLocation,
  stiflingAbhorrentLocation,
  unmatchedPresenceLocation,
];
