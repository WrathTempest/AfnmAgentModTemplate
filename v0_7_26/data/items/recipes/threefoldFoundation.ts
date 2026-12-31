import { RecipeItem } from '../../../types';
import { lesserSpiritGrass } from '../material/spiritGrass';
import { spiritCoreMap } from '../material/spiritCore';
import { smallBone } from '../material/bone';
import { threefoldFoundationPills } from '../pills/consumablePills/threefoldFoundation';
import recipeIcon from '../../../assets/item/recipe/pillRecipe.png';

/** The vault awards the complete set as one reward; three uses total, freely allocated. */
export const threefoldFoundationRecipes: RecipeItem[] = threefoldFoundationPills.map((pill) => ({
  kind: 'recipe',
  name: `${pill.name} Recipe`,
  description: `A waxed recipe sheet for a ${pill.name}. Fine diagrams show the channels to cut into the medicine before sealing its surface.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
  baseItem: { ...pill, stacks: 1 },
  perfectItem: { ...pill, stacks: 1 },
  sublimeItem: { ...pill, stacks: 2 },
  ingredients: [
    { item: lesserSpiritGrass, quantity: 6 },
    { item: smallBone, quantity: 4 },
    { item: spiritCoreMap.bodyForging, quantity: 1 },
  ],
  realmProgress: 'Late',
  difficulty: 'hard',
}));
