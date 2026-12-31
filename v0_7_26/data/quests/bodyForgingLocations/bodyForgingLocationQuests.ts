import { crossroadsMissions } from './crossroadsMissions';
import { heianForestMissions } from './heianForestMissions';
import { liangTiaoMissions } from './liangTiaoMissions';
import { liangTiaoRequests } from './liangTiaoRequests';
import { lingyuMoorMissions } from './lingyuMoorMissions';
import { shouPlainsMissions } from './shouPlainsMissions';
import { xiDianOutpostMissions } from './xidianOutpostMissions';
import { xidianOutpostRequests } from './xidianOutpostRequests';

export const bodyForgingLocationQuests = [
  ...crossroadsMissions,
  ...heianForestMissions,
  ...liangTiaoMissions,
  ...liangTiaoRequests,
  ...lingyuMoorMissions,
  ...shouPlainsMissions,
  ...xiDianOutpostMissions,
  ...xidianOutpostRequests,
];
