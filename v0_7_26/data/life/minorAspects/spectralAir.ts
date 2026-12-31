import { seeker } from '../worldAspects/scenes/shared/callings';
import { WorldAspect } from '../../../types';
import { domainOfGhouls } from '../../locations/soulShard/domainOfGhouls';
import { marrowEssence } from '../essence/marrowEssence';
import { sorrowEssence } from '../essence/sorrowEssence';
import { spectralAirLandscape } from '../worldAspects/terrain/spectralAir';
import { spectralAirScenes } from '../worldAspects/scenes/spectralAir';

export const spectralAir: WorldAspect = {
  id: 'spectralAir',
  displayName: 'Spectral Air',
  description:
    'Drifting spectral winds and twisting, winding mists flowing across a desolate expanse.',
  location: domainOfGhouls.name,
  essenceGeneration: [
    { essence: sorrowEssence.name, perMonth: 0.2 },
    { essence: marrowEssence.name, perMonth: 0.2 },
  ],
  minor: true,
  developmentThresholds: { sect: [], workshop: [], city: [], shrine: [], altar: [] },
  rendering: {
    sceneTerrain: { plain: 'plain', ridge: 'ridge', forest: 'windstone', lake: 'windWell' },
    affinity: seeker,
    ...spectralAirLandscape,
    scenes: spectralAirScenes,
  },
};
