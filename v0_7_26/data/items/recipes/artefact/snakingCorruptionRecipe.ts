import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { pressureEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { zongshiIngot } from '../../material/zongshiIngot';
import {
  snakingCorruption,
  snakingCorruptionPlus,
  snakingCorruptionS,
} from '../../artefacts/snakingCorruption';
import { yinyingGlobule } from '../../material/yinyingGlobule';
import { artefactBlankMap } from '../../material/artefactBlank';

export const snakingCorruptionRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: snakingCorruption,
  perfectItem: snakingCorruptionPlus,
  sublimeItem: snakingCorruptionS,
  ingredients: [
    { item: yinyingGlobule, quantity: 1 },
    { item: zongshiIngot, quantity: 10 },
    { item: pressureEssenceCrystal, quantity: 4 },
    { item: artefactBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${snakingCorruption.name} Recipe`,
  description: `A recipe for a ${snakingCorruption.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
