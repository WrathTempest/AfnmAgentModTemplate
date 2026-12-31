import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/sanguineCrystal.png';

export const sanguineCrystal: CraftingItem = {
  kind: 'material',
  name: 'Sanguine Crystal',
  description:
    'A blood-red crystal formed from the condensed essence of the Crimsontide Sovereign. This crystal pulses with a life of its own, absorbing and storing blood qi from its surroundings. However, prolonged exposure to this effect can lead to devastatingly deadly consequences, making it as dangerous as it is powerful.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  valueTier: 5,
};
