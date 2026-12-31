import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  critSurgeTalismanMap,
  critSurgeTalismanPlusMap,
  critSurgeTalismanSMap,
} from '../../talisman/critSurgeTalisman';
import { hardBone, marbledBone } from '../../material/bone';
import { hardScale, marbledScale } from '../../material/scale';
import { vividBoneShard, vividScaleShard } from '../../material/refinedMonsterParts';

export const critSurgeTalismanIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: critSurgeTalismanMap.qiCondensation,
  perfectItem: critSurgeTalismanPlusMap.qiCondensation,
  ingredients: [
    { item: hardBone, quantity: 3 },
    { item: hardScale, quantity: 3 },
    { item: talismanBlankMap.qiCondensation, quantity: 1 },
  ],
  name: `${critSurgeTalismanMap.qiCondensation.name} Recipe`,
  description: `A recipe for a ${critSurgeTalismanMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const critSurgeTalismanIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: critSurgeTalismanMap.coreFormation,
  perfectItem: critSurgeTalismanPlusMap.coreFormation,
  sublimeItem: critSurgeTalismanSMap.coreFormation,
  ingredients: [
    { item: hardBone, quantity: 9 },
    { item: hardScale, quantity: 9 },
    { item: talismanBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${critSurgeTalismanMap.coreFormation.name} Recipe`,
  description: `A recipe for a ${critSurgeTalismanMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const critSurgeTalismanVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: critSurgeTalismanMap.pillarCreation,
  perfectItem: critSurgeTalismanPlusMap.pillarCreation,
  sublimeItem: critSurgeTalismanSMap.pillarCreation,
  ingredients: [
    { item: marbledBone, quantity: 3 },
    { item: marbledScale, quantity: 3 },
    { item: talismanBlankMap.pillarCreation, quantity: 1 },
  ],
  name: `${critSurgeTalismanMap.pillarCreation.name} Recipe`,
  description: `A recipe for a ${critSurgeTalismanMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const critSurgeTalismanVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: critSurgeTalismanMap.lifeFlourishing,
  perfectItem: critSurgeTalismanPlusMap.lifeFlourishing,
  sublimeItem: critSurgeTalismanSMap.lifeFlourishing,
  ingredients: [
    { item: vividBoneShard, quantity: 3 },
    { item: vividScaleShard, quantity: 3 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${critSurgeTalismanMap.lifeFlourishing.name} Recipe`,
  description: `A recipe for a ${critSurgeTalismanMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const critSurgeTalismanRecipes = [
  critSurgeTalismanIIIRecipe,
  critSurgeTalismanIVRecipe,
  critSurgeTalismanVRecipe,
  critSurgeTalismanVIRecipe,
];
