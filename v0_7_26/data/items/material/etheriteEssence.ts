import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/etheriteEssence.png';

export const etheriteEssence: CraftingItem = {
  kind: 'material',
  name: 'Etherite Essence',
  description:
    'Refined from the strange growths of a well-worked herb field, this crystal contains the powerful essence of rampant, qi-infused life. Such properties make it essential for the crafting of powerful equipment to aid Blossom techniques.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
  valueTier: 4,
};
