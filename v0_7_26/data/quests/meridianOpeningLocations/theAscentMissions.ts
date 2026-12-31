import { createCullingMission } from '../../../util/missionHallHelpers';
import { theAscentName } from '../../locations/locationNames';
import { getNumericReward } from '../../../util/getNumericReward';
import { xuanBian } from '../../monsters/meridianOpening/xuanBian';
import { shanwonui } from '../../monsters/meridianOpening/shanwonui';

export const xuanBianCulling = createCullingMission(
  xuanBian,
  theAscentName,
  'Large flocks of Xuan Bian nesting in The Ascent threatens the supply lines to the Falling Star Observatory. Head over to the Ascent and cull their numbers.',
  getNumericReward(500, 'meridianOpening', 'Middle'),
);

export const shanwonuiCulling = createCullingMission(
  shanwonui,
  theAscentName,
  'Shanwonui Shell glue is used in such a wide variety of crafts that it is always in high demand. Supplies are starting to run low, so hunt some down and deliver their shells to the sect.',
  getNumericReward(500, 'meridianOpening', 'Middle'),
);

export const theAscentMissions = [xuanBianCulling, shanwonuiCulling];
