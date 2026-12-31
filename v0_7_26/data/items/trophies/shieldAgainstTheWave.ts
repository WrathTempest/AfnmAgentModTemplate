import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/shieldAgainstTheWave.png';

export const shieldAgainstTheWaveTrophy: TrophyItem = {
  kind: 'trophy',
  hint: 'Fight in multiple beast waves in a single year.',
  name: 'Shield Against the Wave',
  description: 'A trophy awarded by the people of the land for defending against the beast waves.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  achievementID: 'ACH_SHIELD_AGAINST_THE_WAVE',
};
