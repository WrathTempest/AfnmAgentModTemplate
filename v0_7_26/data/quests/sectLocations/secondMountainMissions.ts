import { createCullingMission } from '../../../util/missionHallHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { secondMountainName } from '../../locations/locationNames';
import { feralStitchV } from '../../monsters/meridianOpening/animatedStitch';

export const feralStitchCulling = createCullingMission(
  feralStitchV,
  secondMountainName,
  "Feral variants of Needle Fairy's creations have been spotted on the lower slopes of the second mountain. Cull their numbers before they become a threat to the nearby settlements.",
  getNumericReward(500, 'pillarCreation', 'Middle'),
);

export const secondMountainMissions = [feralStitchCulling];
