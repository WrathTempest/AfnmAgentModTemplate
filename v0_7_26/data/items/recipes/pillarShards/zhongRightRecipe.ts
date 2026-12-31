import { RecipeItem } from '../../../../types';
import { pillarFragment } from '../../treasure/pillarFragment';
import icon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { cosmicDroplet } from '../../material/cosmicDroplet';
import { redirectRight } from '../../pillarShards/pc/channelling/jadeMine/redirectRight';
import { separatorRight } from '../../pillarShards/pc/channelling/jadeMine/separatorRight';
import { eonGlass } from '../../material/eonGlass';

export const zhongRightRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...pillarFragment, stacks: 2 },
  perfectItem: { ...redirectRight, stacks: 1 },
  realmProgress: 'Middle',
  difficulty: 'hard',
  displayPerfect: true,
  ingredients: [
    {
      item: separatorRight,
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
  name: `${redirectRight.name} Recipe`,
  description: `A recipe to create a ${redirectRight.name}.`,
  icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
