import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/starfireOrchid.png';

export const starfireOrchid: CraftingItem = {
  kind: 'material',
  name: 'Starfire Orchid',
  description:
    'A compact orchid with deep orange petals that radiate measurable heat at close range. The pollen is fine and combustible, a pinch dropped near an open flame will flash briefly. Like many other herbs of the higher realms, it seems to always be on the verge of immolation, as unstable as the world it grows in.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
