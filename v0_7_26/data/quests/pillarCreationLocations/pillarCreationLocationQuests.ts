import { heavenlySwordPillarCreationQuests } from './heavenlySwordRequests';
import {
  jadeSerpentLifeFlourishingQuests,
  jadeSerpentPillarCreationQuests,
} from './jadeSerpentRequests';
import { luYuShanMissions } from './luYuShanMissions';
import { rogueTradeHubPillarCreationQuests } from './rogueTradeHubRequests';
import {
  shenTianLifeFlourishingRequests,
  shenTianPillarCreationRequests,
} from './shenTianCourtRequests';
import { xidianOutpostRuinsMissions } from './xidianOutpostRuinsMissions';

export const pillarCreationLocationQuests = [
  ...xidianOutpostRuinsMissions,
  ...heavenlySwordPillarCreationQuests,
  ...jadeSerpentPillarCreationQuests,
  ...jadeSerpentLifeFlourishingQuests,
  ...luYuShanMissions,
  ...rogueTradeHubPillarCreationQuests,
  ...shenTianPillarCreationRequests,
  ...shenTianLifeFlourishingRequests,
];
