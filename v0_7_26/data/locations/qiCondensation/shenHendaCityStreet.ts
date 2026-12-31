import { GameLocation } from '../../../types/location';
import {
  shenHendaCityName,
  shenHendaCityStreetHeavenfallName,
  shenHendaCityStreetName,
  shenHendaWatchtowerFormationName,
  shenHendaWatchtowerName,
} from '../locationNames';

import bg from '../../../assets/locations/bg/shenHendaCityStreet.png';
import heavenfallBg from '../../../assets/locations/bg/shenHendaCityStreetHeavenfall.png';
import watchtowerBg from '../../../assets/locations/bg/shenHendaWatchtower.png';
import stormFormationBg from '../../../assets/locations/bg/shenHendaWatchtowerFormation.png';

export const shenHendaCityStreet: GameLocation = {
  name: shenHendaCityStreetName,
  battleArena: 'cityBrick',
  description:
    'The streets of the great Shen Henda City itself. In every corner lies a new horror, or a new treasure to be found. Cultivators from all realms, and all walks of life mingle in the great melting pot that is the city, jocking for power or simply trying to stay alive. The great noble houses rarely venture down to the streets, thinking themselves above such base actions, yet this arrogance means they never experience any of the true rarities that can appear.',
  image: bg,
  icon: 'none',
  screenEffect: 'sparkle',
  music: 'Shenhenda',
  ambience: 'Market',
  size: 'small',
  unlocks: [],
  position: { x: 0, y: 0 },
};

export const shenHendaCityStreetHeavenfall: GameLocation = {
  ...shenHendaCityStreet,
  name: shenHendaCityStreetHeavenfallName,
  displayName: shenHendaCityStreetName,
  image: heavenfallBg,
  worldMap: { generation: 'ignore' },
};

export const shenHendaWatchtower: GameLocation = {
  ...shenHendaCityStreet,
  name: shenHendaWatchtowerName,
  displayName: shenHendaCityName,
  image: watchtowerBg,
  worldMap: { generation: 'ignore' },
};

export const shenHendaWatchtowerFormation: GameLocation = {
  ...shenHendaWatchtower,
  name: shenHendaWatchtowerFormationName,
  image: stormFormationBg,
};
