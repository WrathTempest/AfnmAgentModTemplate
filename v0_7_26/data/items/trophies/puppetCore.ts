import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/puppetCore.png';

export const puppetCore: TrophyItem = {
  kind: 'trophy',
  name: 'Puppet Core',
  description:
    'The core of a puppet, gained from making full use of the manufactory construction facilities.',
  hint: 'Construct every type of puppet in the manufactory.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  achievementID: 'ACH_PUPPET_CORE',
};
