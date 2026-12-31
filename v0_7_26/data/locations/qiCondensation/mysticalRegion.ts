import { buildingTypeToName, GameLocation } from '../../../types/location';

import image from '../../../assets/screens/mysticalRegion/curseBg.png';
import formation from '../../../assets/locations/bg/mysticalRegionFormation.png';
import pillar from '../../../assets/locations/bg/mysticalRegionPillar.png';

export const mysticalRegion: GameLocation = {
  name: buildingTypeToName.mysticalRegion,
  battleArena: 'sealedVault',
  description:
    'A strange, qi-formed space, created by the inheritance left behind by the great Emperor Lu Bu Lin within his tomb. Filled to bursting with a bottomless well of priceless treasures, it receives a constant stream of cultivators, willing to risk their lives within its depths.',
  image: image,
  icon: 'none',
  screenEffect: 'chromatic',
  music: 'Tomb',
  ambience: 'Crypt',
  size: 'small',
  unlocks: [],
  position: { x: 0, y: 0 },
};

export const mysticalRegionFormation: GameLocation = {
  ...mysticalRegion,
  name: 'Mystical Region - Formation',
  displayName: mysticalRegion.name,
  image: formation,
  screenEffect: 'aurora',
  worldMap: { generation: 'ignore' },
};

export const mysticalRegionPillar: GameLocation = {
  ...mysticalRegionFormation,
  name: 'Mystical Region - Pillar',
  image: pillar,
};
