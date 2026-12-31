import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/etherealHerb.png';

export const etherealHerb: CraftingItem = {
  kind: 'material',
  name: 'Ethereal Herb',
  description:
    "This translucent plant appears to shimmer between realities, as if only partially present in the physical plane. Ethereal Herbs are known for their ability to augment a cultivator's qi, but any attempt to refine them without the proper techniques risks them vanishing altogether.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};
