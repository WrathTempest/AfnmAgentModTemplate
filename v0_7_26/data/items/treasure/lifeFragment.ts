import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/coreFragment.png';

export const lifeFragment: TreasureItem = {
  kind: 'treasure',
  name: 'Life Fragment',
  description:
    'A dense, knotted core cut from a spirit beast pushing the limits of power of this realm. These come in many varieties, with the stranger the beast the more mind bending the fragment. What causes this variation is currently unknown, and no one yet has found a use for them other than as a trophy.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
