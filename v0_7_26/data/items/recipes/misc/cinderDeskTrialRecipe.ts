import type { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { cinderTrialCarving } from '../../heavenfall/cinderTrialCarving';
import { pureDragonJade } from '../../material/jade';

export const cinderDeskTrialRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Cinder Desk Trial Recipe',
  description: 'A pattern for reproducing the jade carving displayed at the Cinder Desk.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  baseItem: cinderTrialCarving,
  perfectItem: cinderTrialCarving,
  sublimeItem: cinderTrialCarving,
  perfectionEffectOverride: 'none',
  ingredients: [{ item: pureDragonJade, quantity: 1 }],
  displaySublime: true,
  hideFromCompendium: true,
};
