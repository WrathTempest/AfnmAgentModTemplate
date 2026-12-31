import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import {
  harmonyOfSteelAndSpirit,
  harmonyOfSteelAndSpiritPlus,
  harmonyOfSteelAndSpiritS,
} from '../../artefacts/harmonyOfSteelAndSpirit';
import { artefactBlankMap } from '../../material/artefactBlank';
import { pressureEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { zongshiIngot } from '../../material/zongshiIngot';
import { resonanceQuartz } from '../../material/resonanceQuartz';
import { constructCore } from '../../material/constructCore';

export const harmonyOfSteelAndSpirtRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: harmonyOfSteelAndSpirit,
  perfectItem: harmonyOfSteelAndSpiritPlus,
  sublimeItem: harmonyOfSteelAndSpiritS,
  ingredients: [
    { item: constructCore, quantity: 1 },
    { item: zongshiIngot, quantity: 10 },
    { item: pressureEssenceCrystal, quantity: 4 },
    { item: resonanceQuartz, quantity: 5 },
    { item: artefactBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${harmonyOfSteelAndSpirit.name} Recipe`,
  description: `A recipe for a ${harmonyOfSteelAndSpirit.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
