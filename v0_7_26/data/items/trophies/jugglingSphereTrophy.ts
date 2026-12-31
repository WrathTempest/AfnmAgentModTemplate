import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/jugglingSpheresTrophy.png';

export const jugglingSphereTrophy: TrophyItem = {
  kind: 'trophy',
  name: 'Juggling Sphere Trophy',
  description:
    'A trophy from the Te Jingshu festival in Liang Tiao Village, awarded to those that can juggle fifty metal orbs at once.',
  hint: 'Won from the Te Jingshu festival in Liang Tiao Village.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  achievementID: 'ACH_JUGGLING_SPHERE',
};
