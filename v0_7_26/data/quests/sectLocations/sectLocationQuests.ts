import { fifthMountainMissions } from './fifthMountainMissions';
import { herbFieldMissions } from './herbFieldMissions';
import { secondMountainMissions } from './secondMountainMissions';
import { craftingMissions, sectMissions } from './sectMissions';
import { sectFavourExchangeMissions } from './sectFavourExchangeMissions';
import { slipMissionQuests } from './slipMissions';
import { spiritMineMissions } from './spiritMineMissions';

export const sectLocationQuests = [
  ...herbFieldMissions,
  ...sectMissions,
  ...slipMissionQuests,
  ...sectFavourExchangeMissions.map((e) => e.quest),
  ...spiritMineMissions,
  ...craftingMissions,
  ...fifthMountainMissions,
  ...secondMountainMissions,
];
