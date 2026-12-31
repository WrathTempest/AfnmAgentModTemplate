import { CraftingItem } from '../../../../types';
import icon from '../../../../assets/item/material/starCreeper.png';

export const starCreeper: CraftingItem = {
  kind: 'material',
  name: 'Star Creeper',
  description:
    'Vines that seem to hold the heavens within them. The creeping strands glow in a purple hue, with occassional pins of light flashing along the length of it. Retrieved from some of the highest floating islands by Progenitor Lu Bu Lin, his fascination with the heavens drew the comparison forth, and hence it was named as such.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
