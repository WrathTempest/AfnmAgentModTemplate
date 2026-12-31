import { createCollectionMission } from '../../../util/missionHallHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { lacquerRoot, pearlRose } from '../../items/treasure/crop';
import { herbGardenName } from '../../locations/locationNames';

export const lacquerRootCollection = createCollectionMission(
  lacquerRoot,
  herbGardenName,
  'Lacquer Root, along with Mortal Jade, is used to craft many of the Sects sellable goods, so it always needs more supply.',
  getNumericReward(500, 'meridianOpening', 'Early'),
);

export const pearlRoseCollection = createCollectionMission(
  pearlRose,
  herbGardenName,
  'The pearl at the core of a Pearl Rose is highly valuable, and a source of great income for the Sect.',
  getNumericReward(600, 'meridianOpening', 'Middle'),
);

export const herbFieldMissions = [lacquerRootCollection, pearlRoseCollection];
