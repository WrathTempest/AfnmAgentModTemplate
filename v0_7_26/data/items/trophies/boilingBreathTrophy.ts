import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/boilingBreathTrophy.png';

export const boilingBreathTrophy: TrophyItem = {
  kind: 'trophy',
  hint: 'Sell 100 Boiling Breath pills to Yufu Chen.',
  name: 'Boiling Breath Trophy',
  description:
    'A trophy acquired for selling a large number of Boiling Breath pills to the community around fishers on the Feiteng Lake.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  achievementID: 'ACH_BOILING_BREATH',
};
