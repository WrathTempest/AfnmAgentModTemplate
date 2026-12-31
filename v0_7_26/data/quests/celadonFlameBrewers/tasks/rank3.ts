import { Quest } from '../../../../types';
import {
  createBreakthroughCraftQuest,
  createRefineNaturalTreasureQuest,
  createRefineSoulQuest,
} from '../../../../util/guildCraftQuestHelpers';
import { getNumericReward } from '../../../../util/getNumericReward';
import { breakthroughItemRecipeV } from '../../../items/recipes/misc/breakthroughItemRecipe';
import { naturalElixirRecipeV } from '../../../items/recipes/misc/naturalElixirRecipe';
import { refinedSoulRecipeV } from '../../../items/recipes/misc/refinedSoulRecipe';
import { flameToken } from '../../../items/tokens/flameToken';
import { blossomRuin2 } from '../../../locations/coreFormation/blossomRuin2';
import { puppetFactory } from '../../../locations/coreFormation/puppetFactory';
import {
  celadonFlameBrewersName,
  mausoleumGateName,
  valleyOfHungrySoulsName,
} from '../../../locations/locationNames';
import { lowerYanshiYunIsland } from '../../../locations/pillarCreation/lowerYanshiYunIsland';

const refine1 = createRefineSoulQuest(
  refinedSoulRecipeV,
  blossomRuin2.name,
  getNumericReward(10000, 'pillarCreation', 'Late'),
  1,
  celadonFlameBrewersName,
  flameToken,
  5,
  3
);

const refine2 = createRefineSoulQuest(
  refinedSoulRecipeV,
  lowerYanshiYunIsland.name,
  getNumericReward(10000, 'pillarCreation', 'Late'),
  1,
  celadonFlameBrewersName,
  flameToken,
  5,
  3
);

const distilValleyOfHungrySouls = createRefineNaturalTreasureQuest(
  naturalElixirRecipeV,
  valleyOfHungrySoulsName,
  getNumericReward(10000, 'pillarCreation', 'Late'),
  1,
  celadonFlameBrewersName,
  flameToken,
  5,
  3
);

const distil2 = createRefineNaturalTreasureQuest(
  naturalElixirRecipeV,
  puppetFactory.name,
  getNumericReward(10000, 'pillarCreation', 'Late'),
  1,
  celadonFlameBrewersName,
  flameToken,
  5,
  3
);

const breakthroughitemQuest = createBreakthroughCraftQuest(
  breakthroughItemRecipeV,
  mausoleumGateName,
  getNumericReward(10000, 'pillarCreation', 'Late'),
  1,
  celadonFlameBrewersName,
  flameToken,
  5,
  3
);

export const rank3: Quest[] = [
  refine1,
  refine2,
  distilValleyOfHungrySouls,
  distil2,
  breakthroughitemQuest,
];
