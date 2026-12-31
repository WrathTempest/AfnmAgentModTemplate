import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/qiTreeClipping.png';

export const qiTreeClipping: TrophyItem = {
  kind: 'trophy',
  hint: 'Acquired from the depths of the Spirit Well.',
  name: 'Qi-Tree Clipping',
  description:
    'A clipping from a qi-infused tree in the depths of the Spirit Well. It glows with a faint light, a lingering remanent of the blazing power it once resided within.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  achievementID: 'ACH_QI_TREE_CLIPPING',
};
