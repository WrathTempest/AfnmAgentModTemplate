import { CraftingItem } from '../../../types';
import iconAsset from '../../../assets/item/material/ColossusStoneHeart.png';

export const colossusStoneHeart: CraftingItem = {
  kind: 'material',
  name: 'Colossus Stone Heart',
  description:
    'The compressed core stone of a Colossus Tianshan, roughly fist-sized and heavy enough to strain the hand. The outer surface is smooth where constant qi pressure has ground away any roughness. A faint warmth radiates from the interior, the only indication of the immense power contained within.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
