import { createCullingMission } from '../../../util/missionHallHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { mountainviewPassName } from '../../locations/locationNames';
import { awakenedBoulder } from '../../monsters/qiCondensation/awakenedBoulder';
import { keshu } from '../../monsters/qiCondensation/keshu';

export const awakenedBoulderCulling = createCullingMission(
  awakenedBoulder,
  mountainviewPassName,
  'The formations along the edges of the Seventh and Eighth mountains have been weakening, and an unusual number of Awakened Boulders have managed to roll through to threaten the road. Cull them to prevent any further accidents.',
  getNumericReward(500, 'qiCondensation', 'Early'),
);

export const keshuCulling = createCullingMission(
  keshu,
  mountainviewPassName,
  'The formations along the edges of the Seventh and Eighth mountains have been weakening, and an unusual number of Keshu have managed to slip through to threaten the road. Cull them to prevent any further accidents.',
  getNumericReward(500, 'qiCondensation', 'Early'),
);

export const mountainPassMissions = [awakenedBoulderCulling, keshuCulling];
