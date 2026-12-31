import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  empowerTalismanMap,
  empowerTalismanPlusMap,
  empowerTalismanSMap,
} from '../../talisman/empowerTalisman';
import { hardScale, marbledScale } from '../../material/scale';
import { marbledHide, thickHide } from '../../material/hide';
import { vividHideEssence, vividScaleShard } from '../../material/refinedMonsterParts';

export const empowerTalismanIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: empowerTalismanMap.qiCondensation,
  perfectItem: empowerTalismanPlusMap.qiCondensation,
  ingredients: [
    { item: thickHide, quantity: 3 },
    { item: hardScale, quantity: 3 },
    { item: talismanBlankMap.qiCondensation, quantity: 1 },
  ],
  name: `${empowerTalismanMap.qiCondensation.name} Recipe`,
  description: `A recipe for a ${empowerTalismanMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const empowerTalismanIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: empowerTalismanMap.coreFormation,
  perfectItem: empowerTalismanPlusMap.coreFormation,
  sublimeItem: empowerTalismanSMap.coreFormation,
  ingredients: [
    { item: thickHide, quantity: 9 },
    { item: hardScale, quantity: 9 },
    { item: talismanBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${empowerTalismanMap.coreFormation.name} Recipe`,
  description: `A recipe for a ${empowerTalismanMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const empowerTalismanVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: empowerTalismanMap.pillarCreation,
  perfectItem: empowerTalismanPlusMap.pillarCreation,
  sublimeItem: empowerTalismanSMap.pillarCreation,
  ingredients: [
    { item: marbledHide, quantity: 3 },
    { item: marbledScale, quantity: 3 },
    { item: talismanBlankMap.pillarCreation, quantity: 1 },
  ],
  name: `${empowerTalismanMap.pillarCreation.name} Recipe`,
  description: `A recipe for a ${empowerTalismanMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const empowerTalismanVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: empowerTalismanMap.lifeFlourishing,
  perfectItem: empowerTalismanPlusMap.lifeFlourishing,
  sublimeItem: empowerTalismanSMap.lifeFlourishing,
  ingredients: [
    { item: vividHideEssence, quantity: 3 },
    { item: vividScaleShard, quantity: 3 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${empowerTalismanMap.lifeFlourishing.name} Recipe`,
  description: `A recipe for a ${empowerTalismanMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const empowerTalismanRecipes = [
  empowerTalismanIIIRecipe,
  empowerTalismanIVRecipe,
  empowerTalismanVRecipe,
  empowerTalismanVIRecipe,
];
