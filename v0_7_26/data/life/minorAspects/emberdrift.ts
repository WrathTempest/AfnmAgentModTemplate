import { smith } from '../worldAspects/scenes/shared/callings';
import { WorldAspect } from '../../../types/worldAspect';
import { domainOfCinders } from '../../locations/soulShard/domainOfCinders';
import { devotionEssence } from '../essence/devotionEssence';
import { pulseEssence } from '../essence/pulseEssence';
import { emberdriftLandscape } from '../worldAspects/terrain/emberdrift';
import { emberScenes } from '../worldAspects/scenes/ember';

export const emberdrift: WorldAspect = {
  id: 'emberdrift',
  displayName: 'Emberdrift',
  description: 'Ember flakes drift on updrafts over lakes of fire.',
  location: domainOfCinders.name,
  essenceGeneration: [
    { essence: pulseEssence.name, perMonth: 0.2 },
    { essence: devotionEssence.name, perMonth: 0.2 },
  ],
  minor: true,
  developmentThresholds: { sect: [], workshop: [], city: [], shrine: [], altar: [] },
  rendering: {
    sceneTerrain: { plain: 'plain', ridge: 'cinderRidge', forest: 'cinderRidge', lake: 'fireLake' },
    affinity: smith,
    ...emberdriftLandscape,
    scenes: emberScenes,
  },
};
