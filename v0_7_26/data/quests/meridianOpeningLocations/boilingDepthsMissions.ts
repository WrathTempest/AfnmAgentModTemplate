import { createCullingMission } from '../../../util/missionHallHelpers';
import { boilingDepthsName } from '../../locations/locationNames';
import { getNumericReward } from '../../../util/getNumericReward';
import { kongyu } from '../../monsters/meridianOpening/kongyu';
import { yaoyu } from '../../monsters/meridianOpening/yaoyu';

export const kongyuCulling = createCullingMission(
  kongyu,
  boilingDepthsName,
  'Food that aids qi growth is essential to the running of the sect, and seafood from the Feiteng Lake is a key component of that. Hunt Kongyu, and deliver their feelers back to the sect.',
  getNumericReward(500, 'meridianOpening', 'Middle'),
);

export const yaoyuCulling = createCullingMission(
  yaoyu,
  boilingDepthsName,
  'Food that aids qi growth is essential to the running of the sect, and seafood from the Feiteng Lake is a key component of that. Hunt Yaoyu, and deliver their steaks back to the sect.',
  getNumericReward(500, 'meridianOpening', 'Middle'),
);
export const boilingDepthsMissions = [kongyuCulling, yaoyuCulling];
