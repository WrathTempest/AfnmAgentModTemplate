import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { pillarFragment } from '../../treasure/pillarFragment';
import { splitLeft } from '../../pillarShards/pc/channelling/jadeMine/splitLeft';
import { redirectLeft } from '../../pillarShards/pc/channelling/jadeMine/redirectLeft';
import { eonGlass } from '../../material/eonGlass';
import { cosmicDroplet } from '../../material/cosmicDroplet';

export const fenliLeftRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...pillarFragment, stacks: 2 },
  perfectItem: { ...splitLeft, stacks: 1 },
  realmProgress: 'Middle',
  difficulty: 'hard',
  displayPerfect: true,
  ingredients: [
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
  name: `${splitLeft.name} Recipe`,
  description: `A recipe to create a ${splitLeft.name}.`,
  icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
