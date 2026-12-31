import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/moonlightPetal.png';

export const moonlightPetal: CraftingItem = {
  kind: 'material',
  name: 'Moonlight Petal',
  description:
    "Under the glow of a full moon, the Moonlight Petal absorbs the moon's essence. Its calming properties are ideal for refining pills that stabilize the mind and body, though too much exposure to its essence can induce eternal sleep if not handled with care.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};
