import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/trueStormOrb.png';

export const trueStormOrb: TrophyItem = {
  kind: 'trophy',
  hint: 'Defeat a Yingshen Windcaller whilst wearing a Vow of Cloud talisman.',
  name: 'True Storm Orb',
  description:
    'An acknowledgement of your dedication to the Cloud arts, extracted from the corpse of a beast that masters the winds.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  achievementID: 'ACH_TRUE_STORM_ORB',
};
