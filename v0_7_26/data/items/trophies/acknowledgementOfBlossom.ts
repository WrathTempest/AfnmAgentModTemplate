import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/acknowledgementOfBlossom.png';

export const acknowledgementOfBlossom: TrophyItem = {
  kind: 'trophy',
  hint: 'Defeat the Blossom Ancestor whilst wearing a Vow of Blossom talisman.',
  name: 'Acknowledgement of Blossom',
  description:
    'An acknowledgement of your dedication to the Blossom arts, awarded by an ancestor of that very art.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  achievementID: 'ACH_ACKNOWLEDGEMENT_OF_BLOSSOM',
};
