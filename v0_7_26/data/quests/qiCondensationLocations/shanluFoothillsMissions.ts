import { createCullingMission } from '../../../util/missionHallHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { shanluFoothillsName } from '../../locations/locationNames';
import { caojing } from '../../monsters/qiCondensation/caojing';

export const caojingCulling = createCullingMission(
  caojing,
  shanluFoothillsName,
  'A number of complaints have been delivered to the sect about the growing population of Caojing disrupting travel through the Shanlu Foothills. Go and cull this rising threat.',
  getNumericReward(550, 'qiCondensation', 'Early'),
);

export const shanluFoothillsMissions = [caojingCulling];
