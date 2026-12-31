import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  shieldTalismanMap,
  shieldTalismanPlusMap,
  shieldTalismanSMap,
} from '../../talisman/shieldTalisman';
import { hardScale, marbledScale } from '../../material/scale';
import { marbledFur, thickFur } from '../../material/fur';
import { vividScaleShard, vividFurEssence } from '../../material/refinedMonsterParts';

export const shieldTalismanIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: shieldTalismanMap.qiCondensation,
  perfectItem: shieldTalismanPlusMap.qiCondensation,
  ingredients: [
    { item: hardScale, quantity: 3 },
    { item: thickFur, quantity: 3 },
    { item: talismanBlankMap.qiCondensation, quantity: 1 },
  ],
  name: `${shieldTalismanMap.qiCondensation.name} Recipe`,
  description: `A recipe for a ${shieldTalismanMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const shieldTalismanIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: shieldTalismanMap.coreFormation,
  perfectItem: shieldTalismanPlusMap.coreFormation,
  sublimeItem: shieldTalismanSMap.coreFormation,
  ingredients: [
    { item: hardScale, quantity: 9 },
    { item: thickFur, quantity: 9 },
    { item: talismanBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${shieldTalismanMap.coreFormation.name} Recipe`,
  description: `A recipe for a ${shieldTalismanMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const shieldTalismanVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: shieldTalismanMap.pillarCreation,
  perfectItem: shieldTalismanPlusMap.pillarCreation,
  sublimeItem: shieldTalismanSMap.pillarCreation,
  ingredients: [
    { item: marbledScale, quantity: 3 },
    { item: marbledFur, quantity: 3 },
    { item: talismanBlankMap.pillarCreation, quantity: 1 },
  ],
  name: `${shieldTalismanMap.pillarCreation.name} Recipe`,
  description: `A recipe for a ${shieldTalismanMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const shieldTalismanVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: shieldTalismanMap.lifeFlourishing,
  perfectItem: shieldTalismanPlusMap.lifeFlourishing,
  sublimeItem: shieldTalismanSMap.lifeFlourishing,
  ingredients: [
    { item: vividScaleShard, quantity: 3 },
    { item: vividFurEssence, quantity: 3 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${shieldTalismanMap.lifeFlourishing.name} Recipe`,
  description: `A recipe for a ${shieldTalismanMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const shieldTalismanRecipes = [
  shieldTalismanIIIRecipe,
  shieldTalismanIVRecipe,
  shieldTalismanVRecipe,
  shieldTalismanVIRecipe,
];
