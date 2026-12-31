import { createCullingMission } from '../../../util/missionHallHelpers';
import { gaoyuPlateauName } from '../../locations/locationNames';
import { getNumericReward } from '../../../util/getNumericReward';
import { feathzui } from '../../monsters/meridianOpening/feathzui';
import { houlu } from '../../monsters/meridianOpening/houlu';

export const feathzuiCulling = createCullingMission(
  feathzui,
  gaoyuPlateauName,
  'The population of Feathzui on the Gaoyu Plateau has been increasing of late, causing more and more to venture down to threaten the villages in the lower plains. Cull their numbers.',
  getNumericReward(500, 'meridianOpening', 'Early'),
);

export const houluCulling = createCullingMission(
  houlu,
  gaoyuPlateauName,
  'An increase in the qi of the Gaoyu Plateau has pushed the Houlu living there to the peak of their natural realm, threatening to break through into the one beyond. Cull their numbers to curb such a threat.',
  getNumericReward(500, 'meridianOpening', 'Early'),
);

export const gaoyuPlateauMissions = [feathzuiCulling, houluCulling];
