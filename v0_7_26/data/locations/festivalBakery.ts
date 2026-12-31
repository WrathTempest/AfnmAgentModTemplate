import type { GameLocation } from '../../types/location';
import background from '../../assets/screens/furnace/background.png';
import { buildingTypeIcon } from './buildingTypeIcon';
import { festivalBakeryLocationId } from './locationNames';

/** Background for bakery events, without changing the player's current location. */
export const festivalBakery: GameLocation = {
  name: festivalBakeryLocationId,
  battleArena: 'forgeBrick',
  displayName: 'Furnace Pagoda',
  description: 'Bakers work beside tall ovens, kneading and shaping dough for the festival stalls.',
  image: background,
  icon: buildingTypeIcon.crafting,
  music: 'Liangtiao',
  ambience: 'Crowd',
  screenEffect: 'dust',
  position: { x: 2019, y: 406 },
  size: 'normal',
  unlocks: [],
  worldMap: { generation: 'ignore' },
};
