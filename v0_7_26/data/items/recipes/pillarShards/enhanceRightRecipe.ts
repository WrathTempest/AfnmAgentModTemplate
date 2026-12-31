import { RecipeItem } from '../../../../types';
import { enhanceRight } from '../../pillarShards/pc/channelling/craftable/enhanceRight';
import { pillarFragment } from '../../treasure/pillarFragment';

import icon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { cosmicDroplet } from '../../material/cosmicDroplet';
import {
  pillarRemnantDantian,
  pillarRemnantDigestion,
  pillarRemnantEyes,
  pillarRemnantFlesh,
  pillarRemnantMeridians,
  pillarRemnantMuscles,
} from '../../material/pillarRemnants';

export const enhanceRightRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...pillarFragment, stacks: 2 },
  perfectItem: { ...enhanceRight, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'extreme',
  displayPerfect: true,
  ingredients: [
    {
      item: pillarRemnantDantian,
      quantity: 1,
    },
    {
      item: pillarRemnantDigestion,
      quantity: 1,
    },
    {
      item: pillarRemnantEyes,
      quantity: 1,
    },
    {
      item: pillarRemnantFlesh,
      quantity: 1,
    },
    {
      item: pillarRemnantMeridians,
      quantity: 1,
    },
    {
      item: pillarRemnantMuscles,
      quantity: 1,
    },
    {
      item: cosmicDroplet,
      quantity: 1,
    },
  ],
  name: `${enhanceRight.name} Recipe`,
  description: `A recipe to create a ${enhanceRight.name}.`,
  icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
