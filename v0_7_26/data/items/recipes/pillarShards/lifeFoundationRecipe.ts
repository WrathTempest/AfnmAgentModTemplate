import icon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { RecipeItem } from '../../../../types';
import { cosmicDroplet } from '../../material/cosmicDroplet';
import { lifeFoundation } from '../../pillarShards/pc/absorbers/craftable/lifeFoundation';
import { pillarStabilizer } from '../../pillarShards/pc/absorbers/jadeMine/pillarStabilizer';
import { soulReinforcer } from '../../pillarShards/pc/absorbers/jadeMine/soulReinforcer';
import { pillarFragment } from '../../treasure/pillarFragment';

export const lifeFoundationRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...pillarFragment, stacks: 2 },
  perfectItem: { ...lifeFoundation, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'veryhard',
  displayPerfect: true,
  ingredients: [
    {
      item: pillarStabilizer,
      quantity: 2,
    },
    {
      item: soulReinforcer,
      quantity: 2,
    },
    {
      item: cosmicDroplet,
      quantity: 2,
    },
  ],
  name: `${lifeFoundation.name} Recipe`,
  description: `A recipe to create a ${lifeFoundation.name}.`,
  icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
