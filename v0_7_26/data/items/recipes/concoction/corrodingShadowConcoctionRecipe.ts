import { RecipeItem } from '../../../../types/item';
import {
  corrodingShadowConcoctionMap,
  corrodingShadowConcoctionPlusMap,
  corrodingShadowConcoctionSMap,
} from '../../concoctions/corrodingShadowConcoction';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { yinyingGlobule } from '../../material/yinyingGlobule';
import { distillationVialIV } from '../../material/distillationVial';

export const corrodingShadowConcoctionIVRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${corrodingShadowConcoctionMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${corrodingShadowConcoctionMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...corrodingShadowConcoctionMap.coreFormation, stacks: 3 },
  perfectItem: { ...corrodingShadowConcoctionPlusMap.coreFormation, stacks: 3 },
  sublimeItem: { ...corrodingShadowConcoctionSMap.coreFormation, stacks: 3 },
  ingredients: [
    {
      item: distillationVialIV,
      quantity: 3,
    },
    {
      item: yinyingGlobule,
      quantity: 1,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const corrodingShadowConcoctionRecipes = [corrodingShadowConcoctionIVRecipe];
