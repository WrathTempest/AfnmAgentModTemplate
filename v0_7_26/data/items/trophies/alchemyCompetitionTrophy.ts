import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/alchemyCompetitionTrophy.png';

export const alchemyCompetitionTrophy: TrophyItem = {
  kind: 'trophy',
  hint: 'Won by matching the design sheet at the alchemy challenge in the Shen Henda festivals.',
  name: 'Alchemy Competition Trophy',
  description: 'A prize won by crafting the perfect version of the alchemy challenge recipe.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  achievementID: 'ACH_ALCHEMY_COMPETITION',
};
