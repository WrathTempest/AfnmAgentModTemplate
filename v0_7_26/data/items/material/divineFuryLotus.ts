import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/divineFuryLotus.png';

export const divineFuryLotus: CraftingItem = {
  kind: 'material',
  name: 'Divine Fury Lotus',
  description:
    'A crimson lotus that thrums with barely contained rage, its petals crackling with volatile energy that is said to be drawn from the lightning-scarred battlefields where cultivators have fought epic duels. When carefully distilled, its essence becomes the core of potent offensive elixirs that can imbue a cultivator with the raw, destructive power of primordial storms, turning the very qi of the practitioner into a weapon of devastating retribution.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
