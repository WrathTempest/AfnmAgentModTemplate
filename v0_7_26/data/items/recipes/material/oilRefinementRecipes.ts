import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { vividBone } from '../../material/bone';
import { vividClaw } from '../../material/claw';
import { refinementCrucible } from '../../material/distillationVial';
import { vividFur } from '../../material/fur';
import { vividHide } from '../../material/hide';
import { marrowVine } from '../../material/marrowVine';
import {
  vividBoneEssence,
  vividClawEssence,
  vividFurEssence,
  vividHideEssence,
  vividScaleEssence,
} from '../../material/refinedMonsterParts';
import { vividScale } from '../../material/scale';
import { livingSpiritGrass } from '../../material/spiritGrass';

export const vividBoneEssenceRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...vividBoneEssence, stacks: 2 },
  perfectItem: { ...vividBoneEssence, stacks: 4 },
  ingredients: [
    { item: vividBone, quantity: 2 },
    { item: marrowVine, quantity: 2 },
    { item: livingSpiritGrass, quantity: 2 },
    { item: refinementCrucible, quantity: 1 },
  ],
  name: `${vividBoneEssence.name} Recipe`,
  description: `A recipe for ${vividBoneEssence.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const vividClawEssenceRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...vividClawEssence, stacks: 2 },
  perfectItem: { ...vividClawEssence, stacks: 4 },
  ingredients: [
    { item: vividClaw, quantity: 2 },
    { item: marrowVine, quantity: 2 },
    { item: livingSpiritGrass, quantity: 2 },
    { item: refinementCrucible, quantity: 1 },
  ],
  name: `${vividClawEssence.name} Recipe`,
  description: `A recipe for ${vividClawEssence.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const vividScaleEssenceRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...vividScaleEssence, stacks: 2 },
  perfectItem: { ...vividScaleEssence, stacks: 4 },
  ingredients: [
    { item: vividScale, quantity: 2 },
    { item: marrowVine, quantity: 2 },
    { item: livingSpiritGrass, quantity: 2 },
    { item: refinementCrucible, quantity: 1 },
  ],
  name: `${vividScaleEssence.name} Recipe`,
  description: `A recipe for ${vividScaleEssence.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const vividFurEssenceRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...vividFurEssence, stacks: 2 },
  perfectItem: { ...vividFurEssence, stacks: 4 },
  ingredients: [
    { item: vividFur, quantity: 2 },
    { item: marrowVine, quantity: 2 },
    { item: livingSpiritGrass, quantity: 2 },
    { item: refinementCrucible, quantity: 1 },
  ],
  name: `${vividFurEssence.name} Recipe`,
  description: `A recipe for ${vividFurEssence.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const vividHideEssenceRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...vividHideEssence, stacks: 2 },
  perfectItem: { ...vividHideEssence, stacks: 4 },
  ingredients: [
    { item: vividHide, quantity: 2 },
    { item: marrowVine, quantity: 2 },
    { item: livingSpiritGrass, quantity: 2 },
    { item: refinementCrucible, quantity: 1 },
  ],
  name: `${vividHideEssence.name} Recipe`,
  description: `A recipe for ${vividHideEssence.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const oilRefinementRecipes = [
  vividBoneEssenceRecipe,
  vividClawEssenceRecipe,
  vividScaleEssenceRecipe,
  vividFurEssenceRecipe,
  vividHideEssenceRecipe,
];
