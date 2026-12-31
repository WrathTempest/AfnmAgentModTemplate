import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/trueEtherite.png';

export const trueEtherite: TrophyItem = {
  kind: 'trophy',
  hint: 'Boost Etherite Essence to 4x yield, then harvest it.',
  name: 'True Etherite',
  description:
    'An amethyst fragment that forms when Etherite Essence is pushed to four times its natural yield. The etherite energy compressed within the plant during such extreme cultivation cannot fully dissipate, leaving behind this crystallized remnant.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  achievementID: 'ACH_TRUE_ETHERITE',
};
