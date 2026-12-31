import { createCullingMission } from '../../../util/missionHallHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { northernRoadName } from '../../locations/locationNames';
import { maLingzhu } from '../../monsters/qiCondensation/malingzhu';

export const maLingzhuCulling = createCullingMission(
  maLingzhu,
  northernRoadName,
  'Reports have come in that unusually large herds of Ma Lingzhu has been tearing up the Northern Road. Go and cull their numbers before they get any further out of hand.',
  getNumericReward(550, 'qiCondensation', 'Early'),
);

export const northernRoadMissions = [maLingzhuCulling];
