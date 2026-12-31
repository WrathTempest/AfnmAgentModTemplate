import { createCullingMission } from '../../../util/missionHallHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { crossroadsName } from '../../locations/locationNames';
import { gorashi } from '../../monsters/bodyForging/gorashi';
import { ratascar } from '../../monsters/bodyForging/ratascar';

export const ratascarCulling = createCullingMission(
  ratascar,
  crossroadsName,
  'Ratascar have been swarming the Crossroads lately, causing disruption in travel. Cull their numbers so that travel can resume.',
  getNumericReward(450, 'bodyForging', 'Early'),
);

export const gorashiCulling = createCullingMission(
  gorashi,
  crossroadsName,
  'A pack of Gorashi has been spotted, roaming the Crossroads. For the safety of the travelers in the region, slay them.',
  getNumericReward(500, 'bodyForging', 'Early'),
);

export const crossroadsMissions = [ratascarCulling, gorashiCulling];
