import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/DrawnBloom.png';

export const drawnBloom: TrophyItem = {
  kind: 'trophy',
  hint: 'Cleanse with at least 100 stacks of Bloom Saturation in the Bloom Cleansing Chamber.',
  name: 'Drawn Bloom',
  description:
    'A stoppered clay jar holding the green-grey residue drawn from your meridians at the Bloom Cleansing Chamber. It takes a heavy saturation of the Bloom to fill a jar this far.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  achievementID: 'ACH_DRAWN_BLOOM',
};
