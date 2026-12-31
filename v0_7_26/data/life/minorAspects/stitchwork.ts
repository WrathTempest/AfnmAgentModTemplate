import { strandSites } from '../worldAspects/scenes/shared/sites';
import { scribe } from '../worldAspects/scenes/shared/callings';
import { WorldAspect } from '../../../types/worldAspect';
import { domainOfThread } from '../../locations/soulShard/domainOfThread';
import { growthEssence } from '../essence/growthEssence';
import { prideEssence } from '../essence/prideEssence';
import { stitchworkLandscape } from '../worldAspects/terrain/stitchwork';
import { stitchworkScenes } from '../worldAspects/scenes/stitchwork';

export const stitchwork: WorldAspect = {
  id: 'stitchwork',
  displayName: 'Stitchwork',
  description:
    'Fine threads drift between illusion and reality, invisible except where they catch and pull.',
  location: domainOfThread.name,
  essenceGeneration: [
    { essence: growthEssence.name, perMonth: 0.2 },
    { essence: prideEssence.name, perMonth: 0.2 },
  ],
  minor: true,
  developmentThresholds: { sect: [], workshop: [], city: [], shrine: [], altar: [] },
  rendering: {
    sceneTerrain: {
      plain: 'plain',
      ridge: 'reformingRidge',
      forest: 'slateShelf',
      lake: 'slateShelf',
    },
    prepareSites: strandSites,
    affinity: scribe,
    ...stitchworkLandscape,
    scenes: stitchworkScenes,
  },
};
