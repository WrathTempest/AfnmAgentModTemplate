import { islandSites } from './scenes/shared/sites';
import { sword } from './scenes/shared/callings';
import { WorldAspect } from '../../../types/worldAspect';
import { innerWorldEnlightenmentName } from '../../locations/lifeFlourishing/innerWorldEnlightenment';
import { growthEssence } from '../essence/growthEssence';
import { enlightenmentLandscape } from './terrain/enlightenment';
import { skyScenes } from './scenes/sky';

export const enlightenment: WorldAspect = {
  id: 'enlightenment',
  displayName: 'Enlightenment',
  description:
    'Floating islands drift amongst soft clouds, clad in natural formations and shimmering inscriptions. The sun shines down on the natural bounty, filling the wind with the scent of rampant growth and distracting from infinite void that lurks below the sky.',
  location: innerWorldEnlightenmentName,
  essenceGeneration: [{ essence: growthEssence.name, perMonth: 0.3 }],
  developmentThresholds: { sect: [], workshop: [], city: [], shrine: [], altar: [] },
  rendering: {
    sceneTerrain: { plain: 'isleGrass', ridge: 'ridge', forest: 'skyChasm', lake: 'isleWater' },
    prepareSites: islandSites,
    affinity: sword,
    ...enlightenmentLandscape,
    scenes: skyScenes,
  },
};
