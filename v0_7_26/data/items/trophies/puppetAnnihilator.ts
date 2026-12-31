import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/puppetAnnihilator.png';

export const puppetAnnihilator: TrophyItem = {
  kind: 'trophy',
  hint: 'Defeat the Merciless puppet in the Training Grounds.',
  name: 'Puppet Annihilator',
  description: 'Acquired by defeating the Merciless puppet in the Training Grounds.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  achievementID: 'ACH_PUPPET_ANNIHILATOR',
};
