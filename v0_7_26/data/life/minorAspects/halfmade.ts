import { scribe } from '../worldAspects/scenes/shared/callings';
import { WorldAspect } from '../../../types/worldAspect';
import { domainOfTheMaker } from '../../locations/soulShard/domainOfTheMaker';
import { growthEssence } from '../essence/growthEssence';
import { sorrowEssence } from '../essence/sorrowEssence';
import { halfmadeLandscape } from '../worldAspects/terrain/halfmade';
import { halfmadeScenes } from '../worldAspects/scenes/halfmade';

export const halfmade: WorldAspect = {
  id: 'halfmade',
  displayName: 'Halfmade',
  description:
    'A green world that stops fades to bare grey in the far distance. Small shapes move through the grass and watch with bright eyes, their grey bodies half-set and running as if made of dissolving paint.',
  location: domainOfTheMaker.name,
  essenceGeneration: [
    { essence: growthEssence.name, perMonth: 0.2 },
    { essence: sorrowEssence.name, perMonth: 0.2 },
  ],
  minor: true,
  developmentThresholds: { sect: [], workshop: [], city: [], shrine: [], altar: [] },
  rendering: {
    sceneTerrain: {
      plain: 'plain',
      ridge: 'unfinishedScarp',
      forest: 'forest',
      lake: 'unfinishedScarp',
    },
    affinity: scribe,
    ...halfmadeLandscape,
    scenes: halfmadeScenes,
  },
};
