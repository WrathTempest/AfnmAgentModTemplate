import { createCullingMission } from '../../../util/missionHallHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { xiDianOutpostRuinsName } from '../../locations/locationNames';
import { twistedGorashi } from '../../monsters/pillarCreation/twistedGorashi';
import { twistedRatascar } from '../../monsters/pillarCreation/twistedRatascar';

export const twistedRatascarCulling = createCullingMission(
  twistedRatascar,
  xiDianOutpostRuinsName,
  "The fallen star's corruption has twisted simple Ratascar into multiplying abominations. Their unnatural replication threatens to spread the firmament's influence beyond the crater. Eliminate them before they establish breeding colonies in the surrounding regions.",
  getNumericReward(500, 'pillarCreation', 'Middle'),
);

export const twistedGorashiCulling = createCullingMission(
  twistedGorashi,
  xiDianOutpostRuinsName,
  'Firmament-corrupted Gorashi have been sighted prowling the ruins, their forms warping reality itself. These reality-rending predators pose an existential threat to any who encounter them. They must be destroyed before their corruption spreads to other creatures in the region.',
  getNumericReward(500, 'pillarCreation', 'Middle'),
);

export const xidianOutpostRuinsMissions = [twistedRatascarCulling, twistedGorashiCulling];
