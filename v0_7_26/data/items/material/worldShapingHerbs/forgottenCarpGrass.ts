import { CraftingItem } from '../../../../types';
import forgottenCarpGrassIconAsset from '../../../../assets/item/material/ForgottenCarpGrass.png';

export const forgottenCarpGrass: CraftingItem = {
  kind: 'material',
  name: 'Forgotten Carp Grass',
  description:
    'Folklore speaks of a pair of carps who would travel rivers across all of Linghe. The pair were easily identified by their unique colors and were inseperable. It was even said that being with your lover when you discover them was a blessing on your partnership, to last eternal. That is, until one of the carps was found alone. From that sighting on it stopped moving and slowly settled into the sand of the river. The carp was said to have lay there crying until grass fully bloomed around it, resulting in the herb used in the modern day.',
  icon: forgottenCarpGrassIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
