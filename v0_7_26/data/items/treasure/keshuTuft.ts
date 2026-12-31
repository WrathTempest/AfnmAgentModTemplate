import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/keshuTuft.png';

export const keshuTuft: TreasureItem = {
  kind: 'treasure',
  name: 'Keshu Tuft',
  description:
    'The back-fur of a Keshu, protected within its stone shell, is said to be one of the softest available in the land. As a result, the small-yet-vicious creatures have been hunted almost to extinction.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};
