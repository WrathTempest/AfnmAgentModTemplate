import type { TrophyItem } from '../../../types/item';
import icon from '../../../assets/item/trophy/GoldsmithsTouchstone.png';

export const goldsmithsTouchstone: TrophyItem = {
  kind: 'trophy',
  name: "Goldsmith's Touchstone",
  hint: 'Own an item of quality 15 or higher and show it to the craftspeople of Shen Henda City.',
  description:
    'A flat black stone with a thumb hollow worn into one edge. Across its face run thin streaks of gold, from pale yellow at one end to nearly copper at the other.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  achievementID: 'ACH_GOLDSMITHS_TOUCHSTONE',
};
