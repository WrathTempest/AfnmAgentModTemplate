import { Quest } from '../../../../types';
import {
  createBreakthroughCraftQuest,
  createRefineNaturalTreasureQuest,
  createRefineSoulQuest,
} from '../../../../util/guildCraftQuestHelpers';
import { getNumericReward } from '../../../../util/getNumericReward';
import { breakthroughItemRecipeIII } from '../../../items/recipes/misc/breakthroughItemRecipe';
import { naturalElixirRecipeIII } from '../../../items/recipes/misc/naturalElixirRecipe';
import { refinedSoulRecipeIII } from '../../../items/recipes/misc/refinedSoulRecipe';
import { flameToken } from '../../../items/tokens/flameToken';
import {
  ancestralBarrowsName,
  bonePileName,
  celadonFlameBrewersName,
  jingdiRoostName,
  mausoleumGateName,
  starDrapedPeakName,
} from '../../../locations/locationNames';

const refineBonePile = createRefineSoulQuest(
  refinedSoulRecipeIII,
  bonePileName,
  getNumericReward(5000, 'qiCondensation', 'Late'),
  1,
  celadonFlameBrewersName,
  flameToken,
  1,
  1
);

const refineAncestralCatacombs = createRefineSoulQuest(
  refinedSoulRecipeIII,
  ancestralBarrowsName,
  getNumericReward(5000, 'qiCondensation', 'Late'),
  1,
  celadonFlameBrewersName,
  flameToken,
  1,
  1
);

const distilJingdiRoost = createRefineNaturalTreasureQuest(
  naturalElixirRecipeIII,
  jingdiRoostName,
  getNumericReward(5000, 'qiCondensation', 'Late'),
  1,
  celadonFlameBrewersName,
  flameToken,
  1,
  1
);

const distilStarDrapedPeak = createRefineNaturalTreasureQuest(
  naturalElixirRecipeIII,
  starDrapedPeakName,
  getNumericReward(5000, 'qiCondensation', 'Late'),
  1,
  celadonFlameBrewersName,
  flameToken,
  1,
  1
);

const breakthroughitemQuest = createBreakthroughCraftQuest(
  breakthroughItemRecipeIII,
  mausoleumGateName,
  getNumericReward(5000, 'qiCondensation', 'Late'),
  1,
  celadonFlameBrewersName,
  flameToken,
  1,
  1
);

export const rank1: Quest[] = [
  refineBonePile,
  refineAncestralCatacombs,
  distilJingdiRoost,
  distilStarDrapedPeak,
  breakthroughitemQuest,
];
