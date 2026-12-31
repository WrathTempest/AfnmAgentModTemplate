import { createCullingMission } from '../../../util/missionHallHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { valleyOfHungrySoulsName } from '../../locations/locationNames';
import { degui } from '../../monsters/qiCondensation/degui';
import { soulHoarder } from '../../monsters/qiCondensation/soulHoarder';

export const deguiCulling = createCullingMission(
  degui,
  valleyOfHungrySoulsName,
  'The more cultivators buried in the valley, the greater the number of corrupt and unquiet souls that haunt its rocky passages. Go there and cull off the most problematic of their numbers, to help keep it safe for travellers.',
  getNumericReward(550, 'qiCondensation', 'Middle'),
);

export const soulHoarderCulling = createCullingMission(
  soulHoarder,
  valleyOfHungrySoulsName,
  'Every now and then, an unquiet soul realises it can feed on the living to regain some semblance of its further power. These must be eliminated before they can become a true threat.',
  getNumericReward(600, 'qiCondensation', 'Middle'),
);

export const valleyOfHungrySoulsMissions = [deguiCulling, soulHoarderCulling];
