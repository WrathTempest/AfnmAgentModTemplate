import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { pillarFragment } from '../../treasure/pillarFragment';
import { eonGlass } from '../../material/eonGlass';
import { cosmicDroplet } from '../../material/cosmicDroplet';
import { splitRight } from '../../pillarShards/pc/channelling/jadeMine/splitRight';
import { redirectRight } from '../../pillarShards/pc/channelling/jadeMine/redirectRight';

export const fenliRightRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...pillarFragment, stacks: 2 },
  perfectItem: { ...splitRight, stacks: 1 },
  realmProgress: 'Middle',
  difficulty: 'hard',
  displayPerfect: true,
  ingredients: [
    {
      item: redirectRight,
      quantity: 1,
    },
    {
      item: eonGlass,
      quantity: 1,
    },
    {
      item: cosmicDroplet,
      quantity: 1,
    },
  ],
  name: `${splitRight.name} Recipe`,
  description: `A recipe to create a ${splitRight.name}.`,
  icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
