import { createCullingMission } from '../../../util/missionHallHelpers';
import { lingyuLurker } from '../../monsters/bodyForging/lingyuLurker';
import { lingyuMoorName } from '../../locations/locationNames';
import { poeyu } from '../../monsters/bodyForging/poeyu';
import { getNumericReward } from '../../../util/getNumericReward';

export const lurkerCulling = createCullingMission(
  lingyuLurker,
  lingyuMoorName,
  'The population of Lurkers in the Lingyu Moor is reaching worrying levels. Cull their numbers.',
  getNumericReward(600, 'bodyForging', 'Middle'),
);

export const poeyuCulling = createCullingMission(
  poeyu,
  lingyuMoorName,
  'A number of Poeyu have been harassing herb gatherers entering the Lingyu Moor, damaging the efforts of the local healers. Cull their numbers.',
  getNumericReward(600, 'bodyForging', 'Middle'),
);

export const lingyuMoorMissions = [lurkerCulling, poeyuCulling];
