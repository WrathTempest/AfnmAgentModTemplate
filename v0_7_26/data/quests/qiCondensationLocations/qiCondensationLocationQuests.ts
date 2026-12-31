import { jiaoRestStopRequests } from './jiaoRestStopRequests';
import { jingdiRiseMissions } from './jingdiRiseMissions';
import { mausoleumGateRequests } from './mausoleumGateRequests';
import { mountainPassMissions } from './mountainPassMissions';
import { northernRoadMissions } from './northernRoadMissions';
import { shanluFoothillsMissions } from './shanluFoothillsMissions';
import { valleyOfHungrySoulsMissions } from './valleyOfHungrySoulsMissions';

export const qiCondensationLocationQuests = [
  ...mountainPassMissions,
  ...northernRoadMissions,
  ...shanluFoothillsMissions,
  ...jingdiRiseMissions,
  ...valleyOfHungrySoulsMissions,
  ...jiaoRestStopRequests,
  ...mausoleumGateRequests,
];
