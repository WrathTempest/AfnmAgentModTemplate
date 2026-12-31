import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  pureReinforcementCauldron,
  pureReinforcementCauldronPlus,
  pureReinforcementCauldronS,
} from '../../cauldron/pureReinforcementCauldron';
import { pressureEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { shadowMote } from '../../material/shadowMote';

export const pureReinforcementCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...pureReinforcementCauldron,
    stacks: 1,
  },
  perfectItem: {
    ...pureReinforcementCauldronPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...pureReinforcementCauldronS,
    stacks: 1,
  },
  ingredients: [
    { item: pressureEssenceCrystal, quantity: 3 },
    { item: spiritFlameGrass, quantity: 11 },
    { item: shadowMote, quantity: 3 },
  ],
  name: `${pureReinforcementCauldron.name} Recipe`,
  description: `A recipe for an ${pureReinforcementCauldron.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
