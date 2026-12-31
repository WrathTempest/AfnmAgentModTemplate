import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/HollowCoreFragment.png';

export const hollowCoreFragment: CraftingItem = {
  kind: 'material',
  name: 'Hollow Core Fragment',
  description:
    'If a Life Flourishing cultivator dies in the act of bringing forth a new life within their own soul, then the unfinished life dies with them. However, reports have surfaced that twisted versions of this malformed entity have been known to surface decades later, nothing more than beasts looking to ravage the world. Is this a sign that those secretive few in the sixth realm are taming some deadly otherwordly force, or is it something stranger?',
  icon: icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'lifeFlourishing',
};
