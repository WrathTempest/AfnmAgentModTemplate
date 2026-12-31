import { createCullingMission } from '../../../util/missionHallHelpers';
import { leachong } from '../../monsters/bodyForging/leachong';
import { heianForestName } from '../../locations/locationNames';
import { wenziao } from '../../monsters/bodyForging/wenziao';
import { getNumericReward } from '../../../util/getNumericReward';

export const leachongCulling = createCullingMission(
  leachong,
  heianForestName,
  'Reports suggest that the numbers of leachong in the Heian forest are reaching dangerous levels, though their camouflaging abilities makes it hard to say for certain. Regardless, your task is to cull their numbers.',
  getNumericReward(600, 'bodyForging', 'Early'),
);

export const wenziaoCulling = createCullingMission(
  wenziao,
  heianForestName,
  'The wenziao in the Heian forest have been growing bolder, venturing outside its confines and even attacking travellers on the roads to the north. Go to the Heian forest and cull their numbers.',
  getNumericReward(600, 'bodyForging', 'Early'),
);

export const heianForestMissions = [leachongCulling, wenziaoCulling];
