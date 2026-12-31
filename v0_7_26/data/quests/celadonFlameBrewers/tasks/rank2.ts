import { Quest } from '../../../../types';
import {
  createBreakthroughCraftQuest,
  createRefineNaturalTreasureQuest,
  createRefineSoulQuest,
} from '../../../../util/guildCraftQuestHelpers';
import { getNumericReward } from '../../../../util/getNumericReward';
import { breakthroughItemRecipeIV } from '../../../items/recipes/misc/breakthroughItemRecipe';
import { naturalElixirRecipeIV } from '../../../items/recipes/misc/naturalElixirRecipe';
import { refinedSoulRecipeIV } from '../../../items/recipes/misc/refinedSoulRecipe';
import { flameToken } from '../../../items/tokens/flameToken';
import {
  bonePileName,
  buzzingRuinsName,
  celadonFlameBrewersName,
  mausoleumGateName,
  mechanizedRuinsName,
  shugouChasmName,
} from '../../../locations/locationNames';

const refineBonePile = createRefineSoulQuest(
  refinedSoulRecipeIV,
  bonePileName,
  getNumericReward(5000, 'coreFormation', 'Late'),
  1,
  celadonFlameBrewersName,
  flameToken,
  3,
  2
);

const refineMechanisedRuin = createRefineSoulQuest(
  refinedSoulRecipeIV,
  mechanizedRuinsName,
  getNumericReward(5000, 'coreFormation', 'Late'),
  1,
  celadonFlameBrewersName,
  flameToken,
  3,
  2
);

const distilBuzzingRuins = createRefineNaturalTreasureQuest(
  naturalElixirRecipeIV,
  buzzingRuinsName,
  getNumericReward(5000, 'coreFormation', 'Late'),
  1,
  celadonFlameBrewersName,
  flameToken,
  3,
  2
);

const distilShugouChasm = createRefineNaturalTreasureQuest(
  naturalElixirRecipeIV,
  shugouChasmName,
  getNumericReward(5000, 'coreFormation', 'Late'),
  1,
  celadonFlameBrewersName,
  flameToken,
  3,
  2
);

const breakthroughitemQuest = createBreakthroughCraftQuest(
  breakthroughItemRecipeIV,
  mausoleumGateName,
  getNumericReward(5000, 'coreFormation', 'Late'),
  1,
  celadonFlameBrewersName,
  flameToken,
  3,
  2
);

export const rank2: Quest[] = [
  refineBonePile,
  refineMechanisedRuin,
  distilBuzzingRuins,
  distilShugouChasm,
  breakthroughitemQuest,
];
