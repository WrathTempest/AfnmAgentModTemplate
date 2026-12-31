import { CraftingItem } from '../../../../types';
import widowedBeggarsWartIconAsset from '../../../../assets/item/material/WidowedBeggarsWart.png';

export const widowedBeggarsWart: CraftingItem = {
  kind: 'material',
  name: 'Widowed Beggars Wart',
  description:
    "A supremely poisonous spore structure. Light as a feather and paired with it's extremely fragile binding flesh, a strong wind can easily spread a cloud of deathly spore. Documented as the cause for more than two hundred distinct village extinction events.",
  icon: widowedBeggarsWartIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
