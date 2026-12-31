import { CraftingItem } from '../../../types';
import iconAsset from '../../../assets/item/material/JadeSporeling.png';

export const jadeSporeling: CraftingItem = {
  kind: 'material',
  name: 'Jade Sporeling',
  description: 'A fine, powdery substance derived from jade, used in various crafting recipes.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const jadeSpore: CraftingItem = {
  kind: 'material',
  name: 'Jade Spore',
  description: 'A fine, powdery substance derived from jade, used in various crafting recipes.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const jadeSpores = [jadeSporeling, jadeSpore];
