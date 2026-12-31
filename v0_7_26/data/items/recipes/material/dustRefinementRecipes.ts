import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { vividBone } from '../../material/bone';
import { vividClaw } from '../../material/claw';
import { refinementCrucible } from '../../material/distillationVial';
import { millstoneHerb } from '../../material/millstoneHerb';
import { vividBoneAsh, vividClawAsh, vividScaleAsh } from '../../material/refinedMonsterParts';
import { vividScale } from '../../material/scale';
import { livingSpiritGrass } from '../../material/spiritGrass';

export const vividBoneAshRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...vividBoneAsh, stacks: 2 },
  perfectItem: { ...vividBoneAsh, stacks: 4 },
  ingredients: [
    { item: vividBone, quantity: 2 },
    { item: millstoneHerb, quantity: 2 },
    { item: livingSpiritGrass, quantity: 2 },
    { item: refinementCrucible, quantity: 1 },
  ],
  name: `${vividBoneAsh.name} Recipe`,
  description: `A recipe for ${vividBoneAsh.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const vividClawAshRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...vividClawAsh, stacks: 2 },
  perfectItem: { ...vividClawAsh, stacks: 4 },
  ingredients: [
    { item: vividClaw, quantity: 2 },
    { item: millstoneHerb, quantity: 2 },
    { item: livingSpiritGrass, quantity: 2 },
    { item: refinementCrucible, quantity: 1 },
  ],
  name: `${vividClawAsh.name} Recipe`,
  description: `A recipe for ${vividClawAsh.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const vividScaleAshRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...vividScaleAsh, stacks: 2 },
  perfectItem: { ...vividScaleAsh, stacks: 4 },
  ingredients: [
    { item: vividScale, quantity: 2 },
    { item: millstoneHerb, quantity: 2 },
    { item: livingSpiritGrass, quantity: 2 },
    { item: refinementCrucible, quantity: 1 },
  ],
  name: `${vividScaleAsh.name} Recipe`,
  description: `A recipe for ${vividScaleAsh.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const dustRefinementRecipes = [vividBoneAshRecipe, vividClawAshRecipe, vividScaleAshRecipe];
