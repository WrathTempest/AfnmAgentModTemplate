import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/petalOfDevastation.png';

export const petalOfDevastation: CraftingItem = {
  kind: 'material',
  name: 'Petal of Devastation',
  description:
    'A single, seemingly delicate petal from the Blooming Apocalypse. Despite its fragile appearance, it pulsates with destructive energy. When infused with qi, it multiplies rapidly, creating a storm of razor-sharp petals capable of reducing mountains to dust. Cultivators prize these petals for their ability to amplify the destructive power of techniques, but handling them requires utmost caution.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  valueTier: 5,
};
