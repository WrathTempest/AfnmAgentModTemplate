import { createCullingMission } from '../../../util/missionHallHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { dunlong } from '../../monsters/coreFormation/dunLong';
import { shamen } from '../../monsters/coreFormation/shamen';
import { shashe } from '../../monsters/coreFormation/shashe';
import { xiezi } from '../../monsters/coreFormation/xiezi';

export const dunlongHuntingMission = createCullingMission(
  dunlong,
  'Wasteland',
  'A group of researchers mapping the Northern Wastes have reported an increase in Dun Long activity. These burrowing serpents are disrupting their work and making certain areas too dangerous to approach. Clear out some of the Dun Long to allow the researchers to continue their surveys safely.',
  getNumericReward(600, 'coreFormation', 'Middle'),
);

export const shashePlagueQuest = createCullingMission(
  shashe,
  'Wasteland',
  'Several roaming cultivators have encountered unusually aggressive Shashe near the few water sources in the Northern Wastes. These venomous serpents are making it difficult for cultivators to replenish their supplies. Thin out the Shashe population to secure these vital water sources.',
  getNumericReward(600, 'coreFormation', 'Middle'),
);

export const xieziInfestation = createCullingMission(
  xiezi,
  'Wasteland',
  'A researcher studying qi fluctuations in the Northern Wastes has discovered an unusually large concentration of Xiezi in a rocky area. This presents a unique opportunity to gather data on these creatures, but the numbers make it too dangerous. Reduce the Xiezi population to allow for safe observation.',
  getNumericReward(600, 'coreFormation', 'Early'),
);

export const shamenThreat = createCullingMission(
  shamen,
  'Wasteland',
  'A team of artifact hunters in the Northern Wastes accidentally disturbed an ancient site, awakening several Shamen. These sand-encrusted beings are now roaming the area, posing a significant threat to any cultivators or researchers they encounter. Deal with these Shamen to prevent further incidents.',
  getNumericReward(600, 'coreFormation', 'Early'),
);

export const wastelandMissions = [
  dunlongHuntingMission,
  shashePlagueQuest,
  xieziInfestation,
  shamenThreat,
];
