import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { pillarFragment } from '../../treasure/pillarFragment';
import { eonGlass } from '../../material/eonGlass';
import { cosmicDroplet } from '../../material/cosmicDroplet';
import { tCombine } from '../../pillarShards/pc/channelling/craftable/tCombine';
import { tSplitter } from '../../pillarShards/pc/channelling/jadeMine/tSplitter';

export const RonghuiRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...pillarFragment, stacks: 2 },
  perfectItem: { ...tCombine, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'hard',
  displayPerfect: true,
  ingredients: [
    {
      item: tSplitter,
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
  name: `${tCombine.name} Recipe`,
  description: `A recipe to create a ${tCombine.name}.`,
  icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
