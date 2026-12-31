import { CraftingItem } from '../../../types';
import iconAsset from '../../../assets/item/material/TwistedMatter.png';

export const twistedMatter: CraftingItem = {
  kind: 'material',
  name: 'Twisted Matter',
  description:
    'This strange substance is only found falling on the stronger of the stars from the heavens. Black as if drinking in the void itself, it shifts and writhes as if alive. Without proper handling it slowly degrades, annihilating both itself and anything it touches in the process.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  valueTier: 3,
};
