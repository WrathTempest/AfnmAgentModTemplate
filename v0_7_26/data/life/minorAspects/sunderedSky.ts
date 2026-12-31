import { crossingSites } from '../worldAspects/scenes/shared/sites';
import { warden } from '../worldAspects/scenes/shared/callings';
import { WorldAspect } from '../../../types/worldAspect';
import { domainOfTheAccord } from '../../locations/soulShard/domainOfTheAccord';
import { prideEssence } from '../essence/prideEssence';
import { sorrowEssence } from '../essence/sorrowEssence';
import { sunderedSkyLandscape } from '../worldAspects/terrain/sunderedSky';
import { sunderedSkyScenes } from '../worldAspects/scenes/sunderedSky';

export const sunderedSky: WorldAspect = {
  id: 'sunderedSky',
  displayName: 'Sundered Sky',
  description:
    'Shards of pale ruin drift through an open sky, four lights threading the dark between them.',
  location: domainOfTheAccord.name,
  essenceGeneration: [
    { essence: prideEssence.name, perMonth: 0.2 },
    { essence: sorrowEssence.name, perMonth: 0.2 },
  ],
  minor: true,
  developmentThresholds: { sect: [], workshop: [], city: [], shrine: [], altar: [] },
  rendering: {
    sceneTerrain: { plain: 'ruinCourt', ridge: 'ridge', forest: 'openSky', lake: 'openSky' },
    prepareSites: crossingSites,
    affinity: warden,
    ...sunderedSkyLandscape,
    scenes: sunderedSkyScenes,
  },
};
