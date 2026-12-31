import { forgeSites } from '../worldAspects/scenes/shared/sites';
import { smith } from '../worldAspects/scenes/shared/callings';
import { WorldAspect } from '../../../types/worldAspect';
import { domainOfTheForge } from '../../locations/soulShard/domainOfTheForge';
import { breathEssence } from '../essence/breathEssence';
import { scarEssence } from '../essence/scarEssence';
import { temperingLandscape } from '../worldAspects/terrain/tempering';
import { temperingScenes } from '../worldAspects/scenes/tempering';

export const tempering: WorldAspect = {
  id: 'tempering',
  displayName: 'Tempering',
  description:
    'Great iron structures loom overhead, gleaming with an inner heat that constantly reshapes them.',
  location: domainOfTheForge.name,
  essenceGeneration: [
    { essence: breathEssence.name, perMonth: 0.2 },
    { essence: scarEssence.name, perMonth: 0.2 },
  ],
  minor: true,
  developmentThresholds: { sect: [], workshop: [], city: [], shrine: [], altar: [] },
  rendering: {
    sceneTerrain: {
      plain: 'temperingSeam',
      ridge: 'temperingIron',
      forest: 'temperingIron',
      lake: 'temperingSeam',
    },
    prepareSites: forgeSites,
    affinity: smith,
    ...temperingLandscape,
    scenes: temperingScenes,
  },
};
