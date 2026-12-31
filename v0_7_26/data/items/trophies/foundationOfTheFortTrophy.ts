import { TrophyItem } from '../../../types';
import icon from '../../../assets/item/trophy/foundationOfTheFort.png';

export const foundationOfTheFortTrophy: TrophyItem = {
  kind: 'trophy',
  hint: 'Aid in crafting at multiple beast waves in a single year.',
  name: 'Foundation of the Fort',
  description:
    'A trophy awarded by the people of the land for your impactful efforts behind the walls during the beast waves.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  achievementID: 'ACH_FOUNDATION_OF_THE_FORT',
};
