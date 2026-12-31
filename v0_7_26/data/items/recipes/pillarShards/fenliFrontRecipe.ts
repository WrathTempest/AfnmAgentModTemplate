import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { pillarFragment } from '../../treasure/pillarFragment';
import { eonGlass } from '../../material/eonGlass';
import { cosmicDroplet } from '../../material/cosmicDroplet';
import { redirectRight } from '../../pillarShards/pc/channelling/jadeMine/redirectRight';
import { redirectLeft } from '../../pillarShards/pc/channelling/jadeMine/redirectLeft';
import { tSplitter } from '../../pillarShards/pc/channelling/jadeMine/tSplitter';

export const fenliFrontRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...pillarFragment, stacks: 2 },
  perfectItem: { ...tSplitter, stacks: 1 },
  realmProgress: 'Middle',
  difficulty: 'hard',
  displayPerfect: true,
  ingredients: [
    {
      item: redirectRight,
      quantity: 1,
    },
    {
      item: redirectLeft,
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
  name: `${tSplitter.name} Recipe`,
  description: `A recipe to create a ${tSplitter.name}.`,
  icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
