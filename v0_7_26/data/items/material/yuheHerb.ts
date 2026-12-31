import { CraftingItem } from '../../../types/item';

import lesserYuheHerbIcon from '../../../assets/item/material/lesserYuheHerb.png';

export const lesserYuheHerb: CraftingItem = {
  kind: 'material',
  name: 'Lesser Yuhe Herb',
  description:
    'A herb with slight healing properties. Can be refined to enhance the potency of its effects.',
  icon: lesserYuheHerbIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};

export const yuheHerb: CraftingItem = {
  kind: 'material',
  name: 'Yuhe Herb',
  description:
    'A herb with slight healing properties. Can be refined to enhance the potency of its effects.',
  icon: lesserYuheHerbIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const yuheHerbs = [lesserYuheHerb, yuheHerb];
