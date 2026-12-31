import { mirrorSites } from './scenes/shared/sites';
import { seeker } from './scenes/shared/callings';
import { WorldAspect } from '../../../types/worldAspect';
import { tr } from '../../../util/translation';
import { innerWorldIllusionName } from '../../locations/lifeFlourishing/innerWorldIllusion';
import { breathEssence } from '../essence/breathEssence';
import { illusionLandscape } from './terrain/illusion';
import { illusionScenes } from './scenes/illusion';

export const illusion: WorldAspect = {
  id: 'illusion',
  displayName: tr('Illusion', {}, 'worldAspect'),
  description:
    'A world of towering purple crystals and infinitely reflection mirrors. Light bends and twists between facets, making even simple geometry disorientating and mundane objects strange and alien. Shapes step in and out of the polished crystalline surfaces, always just at the edge of vision.',
  location: innerWorldIllusionName,
  essenceGeneration: [{ essence: breathEssence.name, perMonth: 0.3 }],
  developmentThresholds: { sect: [], workshop: [], city: [], shrine: [], altar: [] },
  rendering: {
    sceneTerrain: { plain: 'plain', ridge: 'ridge', forest: 'crystal', lake: 'mirror' },
    prepareSites: mirrorSites,
    affinity: seeker,
    ...illusionLandscape,
    scenes: illusionScenes,
  },
};
