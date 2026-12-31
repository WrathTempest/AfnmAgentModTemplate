import { scribe } from './scenes/shared/callings';
import { WorldAspect } from '../../../types/worldAspect';
import { innerWorldFateName } from '../../locations/lifeFlourishing/innerWorldFate';
import { pulseEssence } from '../essence/pulseEssence';
import { fateLandscape } from './terrain/fate';
import { fateScenes } from './scenes/fate';

export const fate: WorldAspect = {
  id: 'fate',
  displayName: 'Fate',
  description:
    'Tangled flesh and shimmering vines arc over deep chasms, crimson power pulsing along their length. Strange shapes writhe beneath the twisted mass, hidden, cowering from the ever-seeing eyes of the great thorns that tower over the landscape below.',
  location: innerWorldFateName,
  essenceGeneration: [{ essence: pulseEssence.name, perMonth: 0.3 }],
  developmentThresholds: { sect: [], workshop: [], city: [], shrine: [], altar: [] },
  rendering: {
    sceneTerrain: { plain: 'plain', ridge: 'ridge', forest: 'fateThorn', lake: 'fateChasm' },
    affinity: scribe,
    ...fateLandscape,
    scenes: fateScenes,
  },
};
