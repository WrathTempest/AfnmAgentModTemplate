import { RecipeItem } from '../../../../types';
import { cosmicDroplet } from '../../material/cosmicDroplet';
import { enhanceLeft } from '../../pillarShards/pc/channelling/craftable/enhanceLeft';
import { pillarFragment } from '../../treasure/pillarFragment';
import icon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import {
  pillarRemnantDantian,
  pillarRemnantDigestion,
  pillarRemnantEyes,
  pillarRemnantFlesh,
  pillarRemnantMeridians,
  pillarRemnantMuscles,
} from '../../material/pillarRemnants';

export const enhanceLeftRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...pillarFragment, stacks: 2 },
  perfectItem: { ...enhanceLeft, stacks: 1 },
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
  name: `${enhanceLeft.name} Recipe`,
  description: `A recipe to create a ${enhanceLeft.name}.`,
  icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
