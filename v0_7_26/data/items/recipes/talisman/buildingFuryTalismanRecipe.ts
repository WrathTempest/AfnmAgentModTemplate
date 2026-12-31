import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  buildingFuryTalismanMap,
  buildingFuryTalismanPlusMap,
  buildingFuryTalismanSMap,
} from '../../talisman/buildingFuryTalisman';
import { hardClaw, marbledClaw } from '../../material/claw';
import { hardBone, marbledBone } from '../../material/bone';
import { vividClawShard, vividBoneShard } from '../../material/refinedMonsterParts';

export const buildingFuryTalismanIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: buildingFuryTalismanMap.qiCondensation,
  perfectItem: buildingFuryTalismanPlusMap.qiCondensation,
  ingredients: [
    { item: hardClaw, quantity: 3 },
    { item: hardBone, quantity: 3 },
    { item: talismanBlankMap.qiCondensation, quantity: 1 },
  ],
  name: `${buildingFuryTalismanMap.qiCondensation.name} Recipe`,
  description: `A recipe for a ${buildingFuryTalismanMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const buildingFuryTalismanIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: buildingFuryTalismanMap.coreFormation,
  perfectItem: buildingFuryTalismanPlusMap.coreFormation,
  sublimeItem: buildingFuryTalismanSMap.coreFormation,
  ingredients: [
    { item: hardClaw, quantity: 9 },
    { item: hardBone, quantity: 9 },
    { item: talismanBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${buildingFuryTalismanMap.coreFormation.name} Recipe`,
  description: `A recipe for a ${buildingFuryTalismanMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const buildingFuryTalismanVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: buildingFuryTalismanMap.pillarCreation,
  perfectItem: buildingFuryTalismanPlusMap.pillarCreation,
  sublimeItem: buildingFuryTalismanSMap.pillarCreation,
  ingredients: [
    { item: marbledClaw, quantity: 3 },
    { item: marbledBone, quantity: 3 },
    { item: talismanBlankMap.pillarCreation, quantity: 1 },
  ],
  name: `${buildingFuryTalismanMap.pillarCreation.name} Recipe`,
  description: `A recipe for a ${buildingFuryTalismanMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const buildingFuryTalismanVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: buildingFuryTalismanMap.lifeFlourishing,
  perfectItem: buildingFuryTalismanPlusMap.lifeFlourishing,
  sublimeItem: buildingFuryTalismanSMap.lifeFlourishing,
  ingredients: [
    { item: vividClawShard, quantity: 3 },
    { item: vividBoneShard, quantity: 3 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${buildingFuryTalismanMap.lifeFlourishing.name} Recipe`,
  description: `A recipe for a ${buildingFuryTalismanMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const buildingFuryTalismanRecipes = [
  buildingFuryTalismanIIIRecipe,
  buildingFuryTalismanIVRecipe,
  buildingFuryTalismanVRecipe,
  buildingFuryTalismanVIRecipe,
];
