import type { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { suspensionRing } from '../../heavenfall/suspensionRing';
import { shimmeringCopperite } from '../../material/copper';

export const suspensionRingTrialRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Suspension Ring Trial Recipe',
  description: 'A workshop diagram showing the channels and glyphs of a miniature suspension ring.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  baseItem: suspensionRing,
  perfectItem: suspensionRing,
  sublimeItem: suspensionRing,
  perfectionEffectOverride: 'none',
  ingredients: [{ item: shimmeringCopperite, quantity: 1 }],
  displaySublime: true,
  hideFromCompendium: true,
};
