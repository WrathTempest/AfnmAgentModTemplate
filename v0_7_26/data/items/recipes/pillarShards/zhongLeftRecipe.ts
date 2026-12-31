import { RecipeItem } from '../../../../types';
import { pillarFragment } from '../../treasure/pillarFragment';
import icon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { cosmicDroplet } from '../../material/cosmicDroplet';
import { eonGlass } from '../../material/eonGlass';
import { redirectLeft } from '../../pillarShards/pc/channelling/jadeMine/redirectLeft';
import { separatorLeft } from '../../pillarShards/pc/channelling/jadeMine/separatorLeft';

export const zhongLeftRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...pillarFragment, stacks: 2 },
  perfectItem: { ...redirectLeft, stacks: 1 },
  realmProgress: 'Middle',
  difficulty: 'hard',
  displayPerfect: true,
  ingredients: [
    {
      item: separatorLeft,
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
  name: `${redirectLeft.name} Recipe`,
  description: `A recipe to create a ${redirectLeft.name}.`,
  icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
