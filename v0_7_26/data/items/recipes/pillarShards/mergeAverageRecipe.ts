import { RecipeItem } from '../../../../types';
import { pillarFragment } from '../../treasure/pillarFragment';
import icon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { mergeAverage } from '../../pillarShards/pc/channelling/craftable/mergeAverage';
import { separatorLeft } from '../../pillarShards/pc/channelling/jadeMine/separatorLeft';
import { separatorRight } from '../../pillarShards/pc/channelling/jadeMine/separatorRight';

export const mergeAverageRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...pillarFragment, stacks: 2 },
  perfectItem: { ...mergeAverage, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  displayPerfect: true,
  ingredients: [
    {
      item: separatorLeft,
      quantity: 1,
    },
    {
      item: separatorRight,
      quantity: 1,
    },
    {
      item: pillarFragment,
      quantity: 2,
    },
  ],
  name: `${mergeAverage.name} Recipe`,
  description: `A recipe to create a ${mergeAverage.name}.`,
  icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
