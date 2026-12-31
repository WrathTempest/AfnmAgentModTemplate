import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  healTalismanMap,
  healTalismanPlusMap,
  healTalismanSMap,
} from '../../talisman/healTalisman';
import { hardBone, marbledBone } from '../../material/bone';
import { marbledHide, thickHide } from '../../material/hide';
import { vividHideEssence, vividBoneShard } from '../../material/refinedMonsterParts';

export const healTalismanIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: healTalismanMap.qiCondensation,
  perfectItem: healTalismanPlusMap.qiCondensation,
  ingredients: [
    { item: thickHide, quantity: 3 },
    { item: hardBone, quantity: 3 },
    { item: talismanBlankMap.qiCondensation, quantity: 1 },
  ],
  name: `${healTalismanMap.qiCondensation.name} Recipe`,
  description: `A recipe for a ${healTalismanMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const healTalismanIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: healTalismanMap.coreFormation,
  perfectItem: healTalismanPlusMap.coreFormation,
  sublimeItem: healTalismanSMap.coreFormation,
  ingredients: [
    { item: thickHide, quantity: 9 },
    { item: hardBone, quantity: 9 },
    { item: talismanBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${healTalismanMap.coreFormation.name} Recipe`,
  description: `A recipe for a ${healTalismanMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const healTalismanVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: healTalismanMap.pillarCreation,
  perfectItem: healTalismanPlusMap.pillarCreation,
  sublimeItem: healTalismanSMap.pillarCreation,
  ingredients: [
    { item: marbledHide, quantity: 3 },
    { item: marbledBone, quantity: 3 },
    { item: talismanBlankMap.pillarCreation, quantity: 1 },
  ],
  name: `${healTalismanMap.pillarCreation.name} Recipe`,
  description: `A recipe for a ${healTalismanMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const healTalismanVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: healTalismanMap.lifeFlourishing,
  perfectItem: healTalismanPlusMap.lifeFlourishing,
  sublimeItem: healTalismanSMap.lifeFlourishing,
  ingredients: [
    { item: vividHideEssence, quantity: 3 },
    { item: vividBoneShard, quantity: 3 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${healTalismanMap.lifeFlourishing.name} Recipe`,
  description: `A recipe for a ${healTalismanMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const healTalismanRecipes = [
  healTalismanIIIRecipe,
  healTalismanIVRecipe,
  healTalismanVRecipe,
  healTalismanVIRecipe,
];
