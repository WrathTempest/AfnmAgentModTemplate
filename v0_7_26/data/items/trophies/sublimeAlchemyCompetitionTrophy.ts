import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/sublimeAlchemyCompetitionTrophy.png';

export const sublimeAlchemyCompetitionTrophy: TrophyItem = {
  kind: 'trophy',
  hint: 'Won from a sublime craft at the alchemy challenge in the Shen Henda festivals.',
  name: 'Sublime Alchemy Competition Trophy',
  description: 'A prize won by crafting the sublime version of the alchemy challenge recipe.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  achievementID: 'ACH_SUBLIME_ALCHEMY_COMPETITION',
};
