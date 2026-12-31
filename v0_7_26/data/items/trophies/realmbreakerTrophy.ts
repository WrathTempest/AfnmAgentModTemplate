import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/realmbreakerTrophy.png';

export const realmbreakerTrophy: TrophyItem = {
  kind: 'trophy',
  hint: 'Defeat a Hungry Ghoul Realmbreaker.',
  name: 'Realmbreaker Trophy',
  description:
    'A core extracted from a ghoul that has broken through the realms and risen to deadly heights.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  achievementID: 'ACH_REALMBREAKER',
};
