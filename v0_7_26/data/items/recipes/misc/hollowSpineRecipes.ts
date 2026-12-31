import type { RecipeItem } from '../../../../types/item';
import needleIcon from '../../../../assets/item/recipe/boneglassNeedleRecipe.png';
import filterIcon from '../../../../assets/item/recipe/marrowFilterRecipe.png';
import vesselIcon from '../../../../assets/item/recipe/marrowVesselRecipe.png';
import { boneglassNeedle, marrowFilter, marrowVessel } from '../../treasure/hollowSpineTools';
import { hardBone } from '../../material/bone';
import { alchemicalDust } from '../../treasure/alchemicalDust';

export const boneglassNeedleRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Boneglass Extraction Needle Recipe',
  icon: needleIcon,
  description:
    'A section drawing shows a hollow needle aligned with a narrow drain. The collar dimensions are cut into the edge of the stone sheet.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  baseItem: alchemicalDust,
  perfectItem: alchemicalDust,
  sublimeItem: boneglassNeedle,
  displaySublime: true,
  ingredients: [{ item: hardBone, quantity: 1 }],
  hideFromCompendium: true,
  disableInstantCraft: true,
  perfectionEffectOverride: 'none',
};
export const marrowFilterRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Porous Marrow Filter Recipe',
  icon: filterIcon,
  description:
    'An enlarged drawing of the ceramic pores fills this stone sheet. A second section shows how the filter seats above the capsule release.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  baseItem: alchemicalDust,
  perfectItem: alchemicalDust,
  sublimeItem: marrowFilter,
  displaySublime: true,
  ingredients: [{ item: hardBone, quantity: 1 }],
  hideFromCompendium: true,
  disableInstantCraft: true,
  perfectionEffectOverride: 'none',
};
export const marrowVesselRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Sealed Retrieval Vessel Recipe',
  icon: vesselIcon,
  description:
    'The drawing follows the vessel wall through its narrow neck to a recessed locking rim. Beside it, a cutaway shows the matching capsule fitting.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  baseItem: alchemicalDust,
  perfectItem: alchemicalDust,
  sublimeItem: marrowVessel,
  displaySublime: true,
  ingredients: [{ item: hardBone, quantity: 1 }],
  hideFromCompendium: true,
  disableInstantCraft: true,
  perfectionEffectOverride: 'none',
};
export const hollowSpineRecipes = [boneglassNeedleRecipe, marrowFilterRecipe, marrowVesselRecipe];
