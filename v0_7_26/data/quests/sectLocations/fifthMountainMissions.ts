import { createCullingMission } from '../../../util/missionHallHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { fifthMountainName } from '../../locations/locationNames';
import { qiciNierou } from '../../monsters/pillarCreation/qiciNierou';
import { qitanWufeng } from '../../monsters/pillarCreation/qitanWufeng';

export const qitanWufengCulling = createCullingMission(
  qitanWufeng,
  fifthMountainName,
  'A massive tiger gorged on qi has been stalking the mountain paths, its power growing dangerously with each passing day. Eliminate this apex predator before it becomes an existential threat.',
  getNumericReward(500, 'pillarCreation', 'Early'),
);

export const qiciNierouCulling = createCullingMission(
  qiciNierou,
  fifthMountainName,
  'A writhing mass of spiked tentacles has taken root near the qi streams, growing more aggressive as it feeds. Destroy this abomination before its barbed appendages spread further down the mountain.',
  getNumericReward(500, 'pillarCreation', 'Early'),
);

export const fifthMountainMissions = [qitanWufengCulling, qiciNierouCulling];
