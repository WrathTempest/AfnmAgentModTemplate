import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/firmamentShard.png';

export const firmamentShard: TrophyItem = {
  kind: 'trophy',
  hint: 'Defeat a Xing Kuilei whilst wearing a Vow of Celestial talisman.',
  name: 'Firmament Shard',
  description:
    'A shard of the heavenly firmament, extracted from the body of a Xing Kuilei via the use of pure celestial techniques.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  achievementID: 'ACH_FIRMAMENT_SHARD',
};
