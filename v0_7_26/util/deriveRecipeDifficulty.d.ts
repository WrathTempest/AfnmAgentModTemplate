import { CraftingCondition } from '../types/craftingTechnique';
import { CraftingEntity } from '../types/entity';
import { ItemKind, RecipeItem } from '../types/item';
import { Realm, RealmProgress } from '../types/realm';
export type Difficulty = 'easy' | 'medium' | 'hard' | 'veryhard' | 'veryhard+';
export declare const getRealmCraftSkillMult: (realm: Realm, realmProgress: RealmProgress) => number;
export declare const deriveRecipeDifficulty: (
  realm: Realm,
  realmProgress: RealmProgress,
  difficulty: Difficulty,
  kind: ItemKind,
) => {
  completion: number;
  perfection: number;
  stability: number;
  conditions?: CraftingCondition[];
};
export declare const estimateRecipeStarsFromStats: (
  recipe: RecipeItem,
  maxpool: number,
  intensity: number,
  control: number,
) => {
  base: number;
  perfect: number;
};
export declare const estimateRecipeStars: (
  recipe: RecipeItem,
  craftingEntity: CraftingEntity,
) => {
  base: number;
  perfect: number;
};
