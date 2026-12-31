import { createCullingMission } from '../../../util/missionHallHelpers';
import { xiaobu } from '../../monsters/bodyForging/xiaobu';
import { shouPlainsName } from '../../locations/locationNames';
import { niaoster } from '../../monsters/bodyForging/niaoster';
import { getNumericReward } from '../../../util/getNumericReward';

export const xiaobuCulling = createCullingMission(
  xiaobu,
  shouPlainsName,
  'Xiaobu have being causing a nuisance in the Shou Plains, roaming around in large herds and stampeding travellers. Cull their numbers.',
  getNumericReward(550, 'bodyForging', 'Early'),
);

export const niaosterCulling = createCullingMission(
  niaoster,
  shouPlainsName,
  'A number of Niaoster have been reportedly attacking travellers, then fleeing before any effective defense can be mounted. Go to the Shou Plains and hunt them down where they live.',
  getNumericReward(550, 'bodyForging', 'Early'),
);

export const shouPlainsMissions = [xiaobuCulling, niaosterCulling];
