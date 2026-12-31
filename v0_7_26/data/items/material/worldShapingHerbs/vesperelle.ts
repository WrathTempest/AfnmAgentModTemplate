import { CraftingItem } from '../../../../types';
import vesperelleIconAsset from '../../../../assets/item/material/Vesperelle.png';

export const vesperelle: CraftingItem = {
  kind: 'material',
  name: 'Vesperelle',
  description:
    'This multi coloured fungus grows fast despite the shocking density of qi trapped within. Easily mistaken for a mortal mushroom by village gatherers, the unlucky folk who consume it in an ignorant dinner find it to be their last.',
  icon: vesperelleIconAsset,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'worldShaping',
};
