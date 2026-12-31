import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/UnbloodiedHand.png';

export const unbloodiedHand: TrophyItem = {
  kind: 'trophy',
  hint: 'Complete a soul shard delve where only your lifeform deals damage.',
  name: 'Unbloodied Hand',
  description:
    'A pale soul shard from a delve cleared without you striking a single blow, every foe felled by your lifeform alone. Its shape still drifts within the stone.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  achievementID: 'ACH_UNBLOODIED_HAND',
};
