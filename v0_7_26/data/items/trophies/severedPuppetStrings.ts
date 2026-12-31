import type { TrophyItem } from '../../../types/item';
import icon from '../../../assets/item/trophy/SeveredPuppetStrings.png';

export const severedPuppetStrings: TrophyItem = {
  kind: 'trophy',
  name: 'Severed Puppet Strings',
  hint: 'Defeat the Merciless Puppet while fighting as your figment.',
  description:
    'The broken crossbar and strings of the Merciless Puppet, claimed when your figment defeated it in the Training Grounds.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  achievementID: 'ACH_SEVERED_PUPPET_STRINGS',
};
