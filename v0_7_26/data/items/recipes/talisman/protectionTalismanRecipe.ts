import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  protectionTalismanMap,
  protectionTalismanPlusMap,
  protectionTalismanSMap,
} from '../../talisman/protectionTalisman';
import { marbledHide, thickHide } from '../../material/hide';
import { marbledFur, thickFur } from '../../material/fur';
import { tr } from '../../../../util/translation';
import { vividHideEssence, vividFurEssence } from '../../material/refinedMonsterParts';

export const protectionTalismanIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: protectionTalismanMap.qiCondensation,
  perfectItem: protectionTalismanPlusMap.qiCondensation,
  ingredients: [
    { item: thickHide, quantity: 3 },
    { item: thickFur, quantity: 3 },
    { item: talismanBlankMap.qiCondensation, quantity: 1 },
  ],
  name: `${protectionTalismanMap.qiCondensation.name} Recipe`,
  displayName: tr('Aegis Talisman III Recipe'),
  description: tr('A recipe for a {item}.', {
    item:
      protectionTalismanMap.qiCondensation.displayName ?? protectionTalismanMap.qiCondensation.name,
  }),
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const protectionTalismanIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: protectionTalismanMap.coreFormation,
  perfectItem: protectionTalismanPlusMap.coreFormation,
  sublimeItem: protectionTalismanSMap.coreFormation,
  ingredients: [
    { item: thickHide, quantity: 9 },
    { item: thickFur, quantity: 9 },
    { item: talismanBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${protectionTalismanMap.coreFormation.name} Recipe`,
  displayName: tr('Aegis Talisman IV Recipe'),
  description: tr('A recipe for a {item}.', {
    item:
      protectionTalismanMap.coreFormation.displayName ?? protectionTalismanMap.coreFormation.name,
  }),
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const protectionTalismanVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: protectionTalismanMap.pillarCreation,
  perfectItem: protectionTalismanPlusMap.pillarCreation,
  sublimeItem: protectionTalismanSMap.pillarCreation,
  ingredients: [
    { item: marbledHide, quantity: 3 },
    { item: marbledFur, quantity: 3 },
    { item: talismanBlankMap.pillarCreation, quantity: 1 },
  ],
  name: `${protectionTalismanMap.pillarCreation.name} Recipe`,
  displayName: tr('Aegis Talisman V Recipe'),
  description: tr('A recipe for a {item}.', {
    item:
      protectionTalismanMap.pillarCreation.displayName ?? protectionTalismanMap.pillarCreation.name,
  }),
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const protectionTalismanVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: protectionTalismanMap.lifeFlourishing,
  perfectItem: protectionTalismanPlusMap.lifeFlourishing,
  sublimeItem: protectionTalismanSMap.lifeFlourishing,
  ingredients: [
    { item: vividHideEssence, quantity: 3 },
    { item: vividFurEssence, quantity: 3 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${protectionTalismanMap.lifeFlourishing.name} Recipe`,
  displayName: tr('Aegis Talisman VI Recipe'),
  description: tr('A recipe for a {item}.', {
    item:
      protectionTalismanMap.lifeFlourishing.displayName ??
      protectionTalismanMap.lifeFlourishing.name,
  }),
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const protectionTalismanRecipes = [
  protectionTalismanIIIRecipe,
  protectionTalismanIVRecipe,
  protectionTalismanVRecipe,
  protectionTalismanVIRecipe,
];
