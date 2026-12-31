import { createCullingMission } from '../../../util/missionHallHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { baiXiong } from '../../monsters/pillarCreation/baiXiong';
import { zhiQiang } from '../../monsters/pillarCreation/zhiQiang';
import { luYuShanRangeName } from '../../locations/pillarCreation/luYuShanLocations/rangeNameAndDesc';

export const baiXiongCulling = createCullingMission(
  baiXiong,
  luYuShanRangeName,
  'Bai Xiong have established roosts throughout the central caves of the Lu Yushan range, their eerie cries echoing through every passage. The wind songs they weave unsettle any cultivator who lingers too long in their territory. Thin their numbers so the range can be safely traversed once more.',
  getNumericReward(800, 'pillarCreation', 'Middle'),
);

export const zhiQiangCulling = createCullingMission(
  zhiQiang,
  luYuShanRangeName,
  'Venomous Zhi Qiang have been striking at passing cultivators from beneath the loose stone of the central caves. Their ambushes have already claimed several disciples who let their guard slip while exploring the range. Clear them out before more disciples fall to their fangs.',
  getNumericReward(800, 'pillarCreation', 'Middle'),
);

export const luYuShanMissions = [baiXiongCulling, zhiQiangCulling];