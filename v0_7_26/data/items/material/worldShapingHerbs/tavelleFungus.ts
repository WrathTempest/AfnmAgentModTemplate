import { CraftingItem } from '../../../../types';
import tavelleFungusIconAsset from '../../../../assets/item/material/TavelleFungus.png';

export const tavelleFungus: CraftingItem = {
  kind: 'material',
  name: 'Tavelle Fungus',
  description:
    "A depature from the continent's typical fungal growths, this herb appears closer to a rooting plant than fungus. Due to this, it is very rare to discover in the wild, for the beasts of this world don't realize the deadly result of eating this plant.",
  icon: tavelleFungusIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
