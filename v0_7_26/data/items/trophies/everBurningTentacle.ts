import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/everBurningTentacle.png';

export const everBurningTentacle: TrophyItem = {
  kind: 'trophy',
  hint: 'Acquired from the vicinity of the Bifang Crane Corpse.',
  name: 'Ever-Burning Tentacle',
  description:
    'An eternally burning tentacle recovered from the depths of the Feiteng Lake. Qi continuously flows from it, filling any area it is placed within with a warm, comforting light.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  achievementID: 'ACH_EVER_BURNING_TENTACLE',
};
