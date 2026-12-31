import { CraftingItem } from '../../../types';
import icon from '../../../assets/item/material/constructCore.png';

export const constructCore: CraftingItem = {
  kind: 'material',
  name: 'Construct Core',
  description: `A brilliantly shining core taken from the remnants of a colossal construct of the Azurite Empire. The crystal's power affects its surroundings, even after years of consumption within the construct.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  valueTier: 5,
};
