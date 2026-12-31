import { createCullingMission } from '../../../util/missionHallHelpers';
import { feitengLakeName } from '../../locations/locationNames';
import { getNumericReward } from '../../../util/getNumericReward';
import { taoheti } from '../../monsters/meridianOpening/taoheti';
import { jirouqie } from '../../monsters/meridianOpening/jirouqie';

export const taohetiCulling = createCullingMission(
  taoheti,
  feitengLakeName,
  'Whenever the populations of Taoheti grow too large they begin to harass the fishermen in the area, which greatly harms the flow of materials into the sect. Go to the Feiteng Lake and cull their numbers.',
  getNumericReward(500, 'meridianOpening', 'Early'),
);

export const jirouqieCulling = createCullingMission(
  jirouqie,
  feitengLakeName,
  'Jirouqie feathers are invaluable in building crafting chambers, as the oily substance that covers their feathers helps to contain the unstable flux of a craft in fusion. Go to the Feiteng Lake and hunt some Jirouqie.',
  getNumericReward(500, 'meridianOpening', 'Early'),
);

export const feitengLakeMissions = [taohetiCulling, jirouqieCulling];
