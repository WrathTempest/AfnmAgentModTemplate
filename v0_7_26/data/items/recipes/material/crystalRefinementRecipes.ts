import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { vividBone } from '../../material/bone';
import { vividClaw } from '../../material/claw';
import { refinementCrucible } from '../../material/distillationVial';
import { latticeRoot } from '../../material/latticeRoot';
import {
  vividBoneShard,
  vividClawShard,
  vividScaleShard,
} from '../../material/refinedMonsterParts';
import { vividScale } from '../../material/scale';
import { livingSpiritGrass } from '../../material/spiritGrass';

export const vividBoneShardRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...vividBoneShard, stacks: 2 },
  perfectItem: { ...vividBoneShard, stacks: 4 },
  ingredients: [
    { item: vividBone, quantity: 2 },
    { item: latticeRoot, quantity: 2 },
    { item: livingSpiritGrass, quantity: 2 },
    { item: refinementCrucible, quantity: 1 },
  ],
  name: `${vividBoneShard.name} Recipe`,
  description: `A recipe for ${vividBoneShard.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const vividClawShardRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...vividClawShard, stacks: 2 },
  perfectItem: { ...vividClawShard, stacks: 4 },
  ingredients: [
    { item: vividClaw, quantity: 2 },
    { item: latticeRoot, quantity: 2 },
    { item: livingSpiritGrass, quantity: 2 },
    { item: refinementCrucible, quantity: 1 },
  ],
  name: `${vividClawShard.name} Recipe`,
  description: `A recipe for ${vividClawShard.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const vividScaleShardRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...vividScaleShard, stacks: 2 },
  perfectItem: { ...vividScaleShard, stacks: 4 },
  ingredients: [
    { item: vividScale, quantity: 2 },
    { item: latticeRoot, quantity: 2 },
    { item: livingSpiritGrass, quantity: 2 },
    { item: refinementCrucible, quantity: 1 },
  ],
  name: `${vividScaleShard.name} Recipe`,
  description: `A recipe for ${vividScaleShard.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const crystalRefinementRecipes = [
  vividBoneShardRecipe,
  vividClawShardRecipe,
  vividScaleShardRecipe,
];
