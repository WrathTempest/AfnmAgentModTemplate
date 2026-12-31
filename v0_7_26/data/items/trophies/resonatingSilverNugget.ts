import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/resonatingSilverNugget.png';

export const resonatingSilverNugget: TrophyItem = {
  kind: 'trophy',
  hint: 'Mine from a Resonating Silver Trove in the Meridian Opening Late strata of the Yinying Mine.',
  name: 'Resonating Silver Nugget',
  description: 'A chunk of Resonating Silver, buzzing with qi. ',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  achievementID: 'ACH_RESONATING_SILVER_NUGGET',
};
