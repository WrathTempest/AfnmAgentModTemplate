import { boilingDepthsMissions } from './boilingDepthsMissions';
import { crystalShoreRequests } from './crystalShoreRequests';
import { fallingStarObservatoryRequests } from './fallingStarObservatoryRequests';
import { feitengLakeMissions } from './feitengLakeMissions';
import { gaoyuPlateauMissions } from './gaoyuPlateauMissions';
import { theAscentMissions } from './theAscentMissions';

export const meridianOpeningLocationQuests = [
  ...boilingDepthsMissions,
  ...crystalShoreRequests,
  ...fallingStarObservatoryRequests,
  ...feitengLakeMissions,
  ...gaoyuPlateauMissions,
  ...theAscentMissions,
];
