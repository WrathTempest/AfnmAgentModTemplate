import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/marrowVine.png';

export const marrowVine: CraftingItem = {
  kind: 'material',
  name: 'Marrow Vine',
  description:
    'A dark-stemmed vine that bleeds a pale, viscous sap when cut that is lethal to all but the strongest of cultivators. When applied to the materials harvested from powerful spirit beasts it can draw out their latent potential, but the risk of poisoning oneself in the process is significant.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
