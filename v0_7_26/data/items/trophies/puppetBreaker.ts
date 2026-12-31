import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/puppetBreaker.png';

export const puppetBreaker: TrophyItem = {
  kind: 'trophy',
  hint: 'Defeat the Wooden Puppet at tier 7 or higher in the Training Grounds.',
  name: 'Puppet Breaker',
  description:
    'Acquired by defeating the Wooden Puppet at tier 7 or higher in the Training Grounds.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  achievementID: 'ACH_PUPPET_BREAKER',
};
