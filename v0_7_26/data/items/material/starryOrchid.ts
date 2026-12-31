import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/starryOrchid.png';

export const starryOrchid: CraftingItem = {
  kind: 'material',
  name: 'Starry Orchid',
  description:
    'The Starry Orchid blooms only under a sky filled with stars, drawing its power from celestial bodies. Its petals reflect the night sky, and consuming the orchid in elixirs is said to grant visions of the firmament, making it a favourite of the astrologers that keep watch for falling stars.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};
