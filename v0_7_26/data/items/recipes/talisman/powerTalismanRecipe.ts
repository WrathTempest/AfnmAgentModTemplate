import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { pureDragonJade } from '../../material/jade';
import { moonmeldDistillation } from '../../material/moonmeldDistillation';
import { orichalcumIngot } from '../../material/orichalcumIngot';
import { coreZongshiIngot } from '../../material/zongshiIngot';
import { spiritCoreMap } from '../../material/spiritCore';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  greaterPowerTalismanMap,
  greaterPowerTalismanPlusMap,
  greaterPowerTalismanSMap,
} from '../../talisman/powerTalisman';

export const greaterPowerTalismanIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: greaterPowerTalismanMap.qiCondensation,
  perfectItem: greaterPowerTalismanPlusMap.qiCondensation,
  ingredients: [
    { item: pureDragonJade, quantity: 1 },
    { item: spiritCoreMap.qiCondensation, quantity: 1 },
    { item: talismanBlankMap.qiCondensation, quantity: 1 },
  ],
  name: `${greaterPowerTalismanMap.qiCondensation.name} Recipe`,
  description: `A recipe for a ${greaterPowerTalismanMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'medium',
};

export const greaterPowerTalismanIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: greaterPowerTalismanMap.coreFormation,
  perfectItem: greaterPowerTalismanPlusMap.coreFormation,
  sublimeItem: greaterPowerTalismanSMap.coreFormation,
  ingredients: [
    { item: moonmeldDistillation, quantity: 6 },
    { item: spiritCoreMap.coreFormation, quantity: 1 },
    { item: talismanBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${greaterPowerTalismanMap.coreFormation.name} Recipe`,
  description: `A recipe for a ${greaterPowerTalismanMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'medium',
};

export const greaterPowerTalismanVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: greaterPowerTalismanMap.pillarCreation,
  perfectItem: greaterPowerTalismanPlusMap.pillarCreation,
  sublimeItem: greaterPowerTalismanSMap.pillarCreation,
  ingredients: [
    { item: orichalcumIngot, quantity: 6 },
    { item: spiritCoreMap.pillarCreation, quantity: 1 },
    { item: talismanBlankMap.pillarCreation, quantity: 1 },
  ],
  name: `${greaterPowerTalismanMap.pillarCreation.name} Recipe`,
  description: `A recipe for a ${greaterPowerTalismanMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'medium',
};

export const greaterPowerTalismanVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: greaterPowerTalismanMap.lifeFlourishing,
  perfectItem: greaterPowerTalismanPlusMap.lifeFlourishing,
  sublimeItem: greaterPowerTalismanSMap.lifeFlourishing,
  ingredients: [
    { item: coreZongshiIngot, quantity: 6 },
    { item: spiritCoreMap.lifeFlourishing, quantity: 1 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${greaterPowerTalismanMap.lifeFlourishing.name} Recipe`,
  description: `A recipe for a ${greaterPowerTalismanMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'medium',
};

export const greaterPowerTalismanRecipes = [
  greaterPowerTalismanIIIRecipe,
  greaterPowerTalismanIVRecipe,
  greaterPowerTalismanVRecipe,
  greaterPowerTalismanVIRecipe,
];
