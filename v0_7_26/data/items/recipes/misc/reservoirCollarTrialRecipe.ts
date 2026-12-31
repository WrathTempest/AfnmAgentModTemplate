import type { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { reservoirCollar } from '../../heavenfall/reservoirCollar';
import { shimmeringCopperite } from '../../material/copper';

export const reservoirCollarTrialRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Reservoir Collar Trial Recipe',
  description:
    'A sectioned drawing of a reservoir collar, with enlarged diagrams of the channels connecting its nested bands.',
  icon,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  rarity: 'mundane',
  stacks: 1,
  difficulty: 'veryhard',
  baseItem: reservoirCollar,
  perfectItem: reservoirCollar,
  sublimeItem: reservoirCollar,
  perfectionEffectOverride: 'none',
  ingredients: [{ item: shimmeringCopperite, quantity: 1 }],
  displaySublime: true,
  hideFromCompendium: true,
};
