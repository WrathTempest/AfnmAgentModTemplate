import { createCullingMission } from '../../../util/missionHallHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { jingdiRiseName } from '../../locations/locationNames';
import { geziKite } from '../../monsters/qiCondensation/geziKite';
import { yingKite } from '../../monsters/qiCondensation/yingKite';

export const geziKiteCulling = createCullingMission(
  geziKite,
  jingdiRiseName,
  'A flock of Gezi Kite have been attacking as far west as the Jiao Rest Stop, growing bolder by the day. Go and cull this threat before it can cause any real damage.',
  getNumericReward(550, 'qiCondensation', 'Middle'),
);

export const yingKiteCulling = createCullingMission(
  yingKite,
  jingdiRiseName,
  'An especially large flock of Ying Kite have been making their nests on the Jingdi Rise, and attacking traders from Shen Henda City to acquire materials to do so. Go cull their numbers before they can get even further out of control.',
  getNumericReward(550, 'qiCondensation', 'Middle'),
);

export const jingdiRiseMissions = [geziKiteCulling, yingKiteCulling];
