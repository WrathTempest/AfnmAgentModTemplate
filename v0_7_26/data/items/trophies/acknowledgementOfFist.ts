import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/acknowledgementOfFist.png';

export const acknowledgementOfFist: TrophyItem = {
  kind: 'trophy',
  hint: 'Defeat the Fist Ancestor whilst wearing a Vow of Fist talisman.',
  name: 'Acknowledgement of Fist',
  description:
    'An acknowledgement of your dedication to the Fist arts, awarded by an ancestor of that very art.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  achievementID: 'ACH_ACKNOWLEDGEMENT_OF_FIST',
};
