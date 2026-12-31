import { RecipeItem } from '../../../types/item';
import { Realm } from '../../../types/realm';
import { createCraftingMission, createDeliveryMission } from '../../../util/missionHallHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { curatorName } from '../../characters/characterNames';
import { curator } from '../../characters/curator';
import { tr } from '../../../util/translation';
import { piLipCraftingCompanionEncounter } from '../../characters/piLip/utils/piLipCraftingCompanionEncounter';
import {
  bottleneckBreakthroughPillMap,
  bottleneckBreakthroughPillPlusMap,
} from '../../items/breakthrough/bottleneck';
import { coreDemonPill } from '../../items/breakthrough/coreDemonPill';
import { soulvine } from '../../items/material/soulvine';
import {
  armourBlankIIIRecipe,
  armourBlankIIRecipe,
  armourBlankIRecipe,
  armourBlankIVRecipe,
  armourBlankVRecipe,
} from '../../items/recipes/material/armourBlankRecipe';
import {
  artefactBlankIIIRecipe,
  artefactBlankIIRecipe,
  artefactBlankIRecipe,
  artefactBlankIVRecipe,
  artefactBlankVRecipe,
} from '../../items/recipes/material/artefactBlankRecipe';
import {
  bottleneckBreakthroughPillIIIRecipe,
  bottleneckBreakthroughPillIIRecipe,
  bottleneckBreakthroughPillIRecipe,
  bottleneckBreakthroughPillIVRecipe,
  bottleneckBreakthroughPillVRecipe,
} from '../../items/recipes/misc/bottleneckBreakthroughPillRecipe';
import {
  clothingBlankIIIRecipe,
  clothingBlankIIRecipe,
  clothingBlankIRecipe,
  clothingBlankIVRecipe,
  clothingBlankVRecipe,
} from '../../items/recipes/material/clothingBlankRecipe';
import { coreDemonPillRecipe } from '../../items/recipes/breakthrough/coreDemonPillRecipe';
import {
  healingPillRecipeBodyForging,
  healingPillRecipeII,
  healingPillRecipeIII,
  healingPillRecipeIV,
  healingPillRecipeV,
} from '../../items/recipes/pill/healingPillRecipe';
import {
  recuperationPillRecipeBodyForging,
  recuperationPillRecipeIII,
  recuperationPillRecipeIV,
  recuperationPillRecipeMeridianOpening,
  recuperationPillRecipeV,
} from '../../items/recipes/pill/recuperationPillRecipe';
import {
  talismanBlankIIIRecipe,
  talismanBlankIIRecipe,
  talismanBlankIRecipe,
  talismanBlankIVRecipe,
  talismanBlankVRecipe,
} from '../../items/recipes/material/talismanBlankRecipe';
import { nineMountainSectName, thirdMountainName } from '../../locations/locationNames';
import {
  ironskinPillIIIRecipe,
  ironskinPillIIRecipe,
  ironskinPillIRecipe,
  ironskinPillIVRecipe,
  ironskinPillVRecipe,
} from '../../items/recipes/pill/ironskinPillRecipe';
import {
  innerFuryPillIIIRecipe,
  innerFuryPillIIRecipe,
  innerFuryPillIVRecipe,
  innerFuryPillRecipeBodyForging,
  innerFuryPillVRecipe,
} from '../../items/recipes/pill/innerFuryPillRecipe';
import {
  enfeeblingConcoctionIIIRecipe,
  enfeeblingConcoctionIIRecipe,
  enfeeblingConcoctionIVRecipe,
  enfeeblingConcoctionVRecipe,
} from '../../items/recipes/concoction/enfeeblingConcoctionRecipe';
import {
  dissolvingConcoctionIIIRecipe,
  dissolvingConcoctionIIRecipe,
  dissolvingConcoctionIVRecipe,
  dissolvingConcoctionVRecipe,
} from '../../items/recipes/concoction/dissolvingConcoctionRecipe';
import {
  distillationVialIIIRecipe,
  distillationVialIVRecipe,
} from '../../items/recipes/material/distillationVialRecipe';
import { jiankangDistillationRecipe } from '../../items/recipes/material/jiankangDistillationRecipe';
import { moonmeldDistillationRecipe } from '../../items/recipes/material/moonmeldDistillationRecipe';
import {
  regenPillRecipeI,
  regenPillRecipeII,
  regenPillRecipeIII,
  regenPillRecipeIV,
  regenPillRecipeV,
} from '../../items/recipes/pill/regenPillRecipe';
import { thirstingFibersRecipe } from '../../items/recipes/material/thirstingFibersRecipe';
import {
  jiaPlateIVRecipe,
  jiaPlateRecipe,
  jiaPlateVRecipe,
} from '../../items/recipes/clothing/jiaPlateRecipe';
import {
  sectDiscipleGarbIIIRecipe,
  sectDiscipleGarbIIRecipe,
  sectDiscipleGarbIRecipe,
} from '../../items/recipes/clothing/sectDiscipleGarbRecipe';
import {
  vitalPlateIIIRecipe,
  vitalPlateRecipe,
} from '../../items/recipes/clothing/vitalPlateRecipe';
import { brutalFistRobeIIRecipe } from '../../items/recipes/clothing/brutalFistRobeRecipe';
import { shadowPlateRecipe } from '../../items/recipes/clothing/shadowPlateRecipe';
import { shadowFanRecipe } from '../../items/recipes/artefact/shadowFanRecipe';
import { shroudedArcaneWandRecipe } from '../../items/recipes/artefact/shroudedArcaneWandRecipe';
import { RecipeDifficulty } from '../../../types';
import {
  insightPillRecipeI,
  insightPillRecipeII,
  insightPillRecipeIII,
  insightPillRecipeIV,
  insightPillRecipeV,
} from '../../items/recipes/pill/insightPillRecipe';
import {
  controlReagentIIIRecipe,
  controlReagentIIRecipe,
  controlReagentIRecipe,
  controlReagentIVRecipe,
  controlReagentVRecipe,
} from '../../items/recipes/reagents/controlReagentRecipe';
import {
  intensityReagentIIIRecipe,
  intensityReagentIIRecipe,
  intensityReagentIRecipe,
  intensityReagentIVRecipe,
  intensityReagentVRecipe,
} from '../../items/recipes/reagents/intensityReagentRecipe';
import {
  unstableInsightReagentIIIRecipe,
  unstableInsightReagentIIRecipe,
  unstableInsightReagentIRecipe,
  unstableInsightReagentIVRecipe,
  unstableInsightReagentVRecipe,
} from '../../items/recipes/reagents/unstableInsightReagentRecipe';
import {
  craftedControlPillRecipeI,
  craftedControlPillRecipeII,
  craftedControlPillRecipeIII,
  craftedControlPillRecipeIV,
  craftedControlPillRecipeV,
} from '../../items/recipes/pill/controlPillRecipe';
import {
  craftedIntensityPillRecipeI,
  craftedIntensityPillRecipeII,
  craftedIntensityPillRecipeIII,
  craftedIntensityPillRecipeIV,
  craftedIntensityPillRecipeV,
} from '../../items/recipes/pill/intensityPillRecipe';
import {
  aegisDistillation,
  fleshweavingDistillation,
  furyDistillation,
} from '../../items/material/distillations';

const createMission = (realm: Realm) => {
  return createDeliveryMission(
    [bottleneckBreakthroughPillMap[realm], bottleneckBreakthroughPillPlusMap[realm]],
    2,
    nineMountainSectName,
    'To aid with the breakthroughs of their disciples, the sect is in need of a steady supply of Bottleneck Breakthrough Pills.',
    [
      {
        kind: 'speech',
        character: curator.name,
        text: `"Ah, the disciple who took the pill crafting mission I take it. Well, do you have the goods?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: curator.name,
        pose: 'smiling',
        text: `"Nice, very nice. Good quality too. Such dedication and skill is quite commendable, well done. You honour the sect."`,
      },
      {
        kind: 'speech',
        character: curator.name,
        text: `"Go back to the Mission Hall and claim your reward, you've earned it."`,
      },
    ],
    getNumericReward(1300, realm, 'Late'),
  );
};

export const bottleneckPillIMission = createMission('bodyForging');
export const bottleneckPillIIMission = createMission('meridianOpening');
export const bottleneckPillIIIMission = createMission('qiCondensation');
export const bottleneckPillIVMission = createMission('coreFormation');

const coreDemonPillMission = createDeliveryMission(
  [coreDemonPill],
  3,
  nineMountainSectName,
  'To aid with the breakthroughs of their disciples, the sect is in need of a steady supply of Core Demon Pills.',
  [
    {
      kind: 'speech',
      character: curator.name,
      text: `"Ah, the disciple who took the pill crafting mission I take it. Well, do you have the goods?"`,
    },
  ],
  [
    {
      kind: 'speech',
      character: curator.name,
      pose: 'smiling',
      text: `"Nice, very nice. Good quality too. Such dedication and skill is quite commendable, well done. You honour the sect."`,
    },
    {
      kind: 'speech',
      character: curator.name,
      text: `"Go back to the Mission Hall and claim your reward, you've earned it."`,
    },
  ],
  getNumericReward(800, 'coreFormation', 'Late'),
);

const soulvineMission = createDeliveryMission(
  [soulvine],
  5,
  nineMountainSectName,
  'As a key component in the crafting of artefacts, the sect is in need of a steady supply of Soulvine.',
  [
    {
      kind: 'speech',
      character: curator.name,
      text: `"Ah, the disciple who took the gathering mission I take it. Well, do you have the goods?"`,
    },
  ],
  [
    {
      kind: 'speech',
      character: curator.name,
      pose: 'smiling',
      text: `"Nice, very nice. Good quality too. Such dedication and skill is quite commendable, well done. You honour the sect."`,
    },
    {
      kind: 'speech',
      character: curator.name,
      text: `"Go back to the Mission Hall and claim your reward, you've earned it."`,
    },
  ],
  getNumericReward(600, 'coreFormation', 'Middle'),
);

export const aegisDistillationMission = createDeliveryMission(
  [aegisDistillation],
  5,
  nineMountainSectName,
  'One of the three core components of most crafting in the Pillar Creation realm, this distillation is in high demand. The sect is in need of a steady supply of Aegis Distillation.',
  [
    {
      kind: 'speech',
      character: curator.name,
      text: `"Ah, the disciple who took the gathering mission I take it. Well, do you have the goods?"`,
    },
  ],
  [
    {
      kind: 'speech',
      character: curator.name,
      pose: 'smiling',
      text: `"Nice, very nice. Good quality too. Such dedication and skill is quite commendable, well done. You honour the sect."`,
    },
    {
      kind: 'speech',
      character: curator.name,
      text: `"Go back to the Mission Hall and claim your reward, you've earned it."`,
    },
  ],
  getNumericReward(600, 'pillarCreation', 'Middle'),
);

export const furyDistillationMission = createDeliveryMission(
  [furyDistillation],
  5,
  nineMountainSectName,
  'One of the three core components of most crafting in the Pillar Creation realm, this distillation is in high demand. The sect is in need of a steady supply of Aegis Distillation.',
  [
    {
      kind: 'speech',
      character: curator.name,
      text: `"Ah, the disciple who took the gathering mission I take it. Well, do you have the goods?"`,
    },
  ],
  [
    {
      kind: 'speech',
      character: curator.name,
      pose: 'smiling',
      text: `"Nice, very nice. Good quality too. Such dedication and skill is quite commendable, well done. You honour the sect."`,
    },
    {
      kind: 'speech',
      character: curator.name,
      text: `"Go back to the Mission Hall and claim your reward, you've earned it."`,
    },
  ],
  getNumericReward(600, 'pillarCreation', 'Middle'),
);

export const fleshweavingDistillationMission = createDeliveryMission(
  [fleshweavingDistillation],
  5,
  nineMountainSectName,
  'One of the three core components of most crafting in the Pillar Creation realm, this distillation is in high demand. The sect is in need of a steady supply of Aegis Distillation.',
  [
    {
      kind: 'speech',
      character: curator.name,
      text: `"Ah, the disciple who took the gathering mission I take it. Well, do you have the goods?"`,
    },
  ],
  [
    {
      kind: 'speech',
      character: curator.name,
      pose: 'smiling',
      text: `"Nice, very nice. Good quality too. Such dedication and skill is quite commendable, well done. You honour the sect."`,
    },
    {
      kind: 'speech',
      character: curator.name,
      text: `"Go back to the Mission Hall and claim your reward, you've earned it."`,
    },
  ],
  getNumericReward(600, 'pillarCreation', 'Middle'),
);

export const sectMissionsI = [bottleneckPillIMission];
export const sectMissionsII = [bottleneckPillIIMission];
export const sectMissionsIII = [bottleneckPillIIIMission];
export const sectMissionsIV = [bottleneckPillIVMission, coreDemonPillMission, soulvineMission];
export const sectMissionsV = [
  aegisDistillationMission,
  furyDistillationMission,
  fleshweavingDistillationMission,
];

const difficultyToCost = (difficulty: RecipeDifficulty): number => {
  switch (difficulty) {
    case 'easy':
      return 100;
    case 'medium':
      return 180;
    case 'hard':
      return 250;
    case 'veryhard':
      return 330;
    case 'veryhard+':
      return 400;
    default:
      return 0;
  }
};

const craftingPillMissionBuilder = (recipe: RecipeItem) => {
  const baseCost = difficultyToCost(recipe.difficulty);

  return createCraftingMission(
    recipe, //recipe to craft
    getNumericReward(baseCost, recipe.realm as Realm, recipe.realmProgress), //cost to accept mission
    [nineMountainSectName, thirdMountainName], // locations
    curatorName, //appraiser
    tr(
      'The sect has posted a crafting order. Utilizing the {recipe_name}, succeed in crafting and deliver the results to the appraiser.',
      { recipe_name: recipe.displayName ?? recipe.name },
      'description',
    ), // description
    [
      // intro step
      {
        kind: 'speech',
        character: curatorName,
        pose: 'examining',
        text: tr(
          "Present the request you have. I see, so you're attempting the {recipe_name}? You've already paid the spirit stones, so here are the materials.",
          { recipe_name: recipe.name },
        ),
      },
      {
        kind: 'speech',
        character: curatorName,
        text: `You can utilize any of the crafting chambers here, get to work. You've only got the one attempt's ingredients though, so I wish you luck."`,
      },
    ],
    [
      // sublime step
      {
        kind: 'text',
        text: `Opening the cauldron in a burst of steam and medicinal fragrance, you find an unearthly perfect pill. A sublime result, your understanding of the pill is at a peak.`,
      },
      {
        kind: 'addRecipe',
        recipe: recipe.name,
      },
      {
        kind: 'text',
        text: `Storing your things, you make your way to the ${curatorName} to have your pill inspected.`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'smiling',
        text: `"Finished? Let's see the result." He says as he reaches his hand out for your pill. "A sublime result!? How excellent! These requests are supposed to restock our supply, but this is truly wonderful!"`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'smiling',
        text: `"These sort of results deserves a little extra, all within rules and regulations I assure you."`,
      },
    ],
    [
      // perfect step
      {
        kind: 'text',
        text: `Opening the cauldron in a burst of steam and medicinal fragrance, you find a perfect pill. Your understanding of the pill is at a nearly unrivaled level.`,
      },
      {
        kind: 'addRecipe',
        recipe: recipe.name,
      },
      {
        kind: 'text',
        text: `Storing your things, you make your way to the ${curatorName} to have your pill inspected.`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'offering',
        text: `"Finished? Let's see the result." He says as he reaches his hand out for your pill. "A perfect result, how pleasing. The medicinal potency is quite high, you clearly know your stuff. Here is your reward."`,
      },
    ],
    [
      // basic step
      {
        kind: 'text',
        text: `Opening the cauldron in a burst of steam and a weak medicinal fragrance, you find a pill.`,
      },
      {
        kind: 'text',
        text: `Storing your things, you make your way to the ${curatorName} to have your pill inspected.`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'examining',
        text: `"Finished? Let's see the result." He says as he reaches his hand out for your pill. "A standard result, very well. The medicinal potency is sufficient, this is an acceptable result for a reward."`,
      },
    ],
    [
      // failure step
      {
        kind: 'text',
        text: `Opening the cauldron in a burst of steam and a faint burning smell, you find nothing but ash.`,
      },
      {
        kind: 'text',
        text: `Disappointed, you store your things, you make your way to the ${curatorName} to inform him of the result.`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'startled',
        text: `"Finished? Let's see the result." He says as he reaches his hand out for your pill. "Hmm? Where is the pill?"`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'weary',
        text: `Realizing his mistake he continues. "Ah, I see, no success in there? It happens. No success does mean no reward however, so you've paid the price for it. Take it as a lesson for the future."`,
      },
    ],
    getNumericReward(baseCost * 1.4, recipe.realm as Realm, recipe.realmProgress), // favour reward
    piLipCraftingCompanionEncounter,
  );
};

const craftingItemMissionBuilder = (recipe: RecipeItem) => {
  const baseCost = difficultyToCost(recipe.difficulty);

  return createCraftingMission(
    recipe, //recipe to craft
    getNumericReward(baseCost, recipe.realm as Realm, recipe.realmProgress), //cost to accept mission
    [nineMountainSectName, thirdMountainName], // locations
    curatorName, //appraiser
    tr(
      'The sect has posted a crafting order. Utilizing the {recipe_name}, succeed in crafting and deliver the results to the appraiser.',
      { recipe_name: recipe.displayName ?? recipe.name },
      'description',
    ), // description
    [
      // intro step
      {
        kind: 'speech',
        character: curatorName,
        pose: 'examining',
        text: tr(
          "Present the request you have. I see, so you're attempting the {recipe_name}? You've already paid the spirit stones, so here are the materials.",
          { recipe_name: recipe.name },
        ),
      },
      {
        kind: 'speech',
        character: curatorName,
        text: `You can utilize any of the crafting chambers here, get to work. You've only got the one attempt's ingredients though, so I wish you luck."`,
      },
    ],
    [
      // sublime step
      {
        kind: 'text',
        text: `Opening the cauldron in a burst of steam, you find a staggering number of items. A sublime result, your understanding of the crafting process is at a peak.`,
      },
      {
        kind: 'addRecipe',
        recipe: recipe.name,
      },
      {
        kind: 'text',
        text: `Storing your things, you make your way to the ${curatorName} to have your items inspected.`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'smiling',
        text: `"Finished? Let's see the result." He says as he extends a tray for your items. "A sublime result!? How excellent! These requests are supposed to restock our supply, but this is truly wonderful!"`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'smiling',
        text: `"These sort of results deserves a little extra, all within rules and regulations I assure you."`,
      },
    ],
    [
      // perfect step
      {
        kind: 'text',
        text: `Opening the cauldron in a burst of steam, you find an impressive array of items. Your understanding of the crafting process is at a nearly unrivaled level.`,
      },
      {
        kind: 'addRecipe',
        recipe: recipe.name,
      },
      {
        kind: 'text',
        text: `Storing your things, you make your way to the ${curatorName} to have your items inspected.`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'offering',
        text: `"Finished? Let's see the result." He says as he extends a tray for your items. "A perfect result, how pleasing. The result is immaculate and the count plentiful, you clearly know your stuff. Here is your reward."`,
      },
    ],
    [
      // basic step
      {
        kind: 'text',
        text: `Opening the cauldron in a burst of steam, you find an assortment of items.`,
      },
      {
        kind: 'text',
        text: `Storing your things, you make your way to the ${curatorName} to have your items inspected.`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'examining',
        text: `"Finished? Let's see the result." He says as he extends a tray for your items. "A standard result, very well. The count is sufficient, albeit it with a bit of waste. However, this is an acceptable result for a reward."`,
      },
    ],
    [
      // failure step
      {
        kind: 'text',
        text: `Opening the cauldron in a burst of steam and a faint burning smell, you find nothing but ash.`,
      },
      {
        kind: 'text',
        text: `Disappointed, you store your things, you make your way to the ${curatorName} to inform him of the result.`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'startled',
        text: `"Finished? Let's see the result." He says as he extends a tray for your items. "Hmm? Where are they?"`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'weary',
        text: `Realizing his mistake he continues. "Ah, I see, no success in there? It happens. No success does mean no reward however, so you've paid the price for it. Take it as a lesson for the future."`,
      },
    ],
    getNumericReward(baseCost * 1.4, recipe.realm as Realm, recipe.realmProgress), // favour reward
    piLipCraftingCompanionEncounter,
  );
};

const craftingEquippableMissionBuilder = (recipe: RecipeItem) => {
  const baseCost = difficultyToCost(recipe.difficulty);

  return createCraftingMission(
    recipe, //recipe to craft
    getNumericReward(baseCost, recipe.realm as Realm, recipe.realmProgress), //cost to accept mission
    [nineMountainSectName, thirdMountainName], // locations
    curatorName, //appraiser
    tr(
      'The sect has posted a crafting order. Utilizing the {recipe_name}, succeed in crafting and deliver the results to the appraiser.',
      { recipe_name: recipe.displayName ?? recipe.name },
      'description',
    ), // description
    [
      // intro step
      {
        kind: 'speech',
        character: curatorName,
        pose: 'examining',
        text: tr(
          "Present the request you have. I see, so you're attempting the {recipe_name}? You've already paid the spirit stones, so here are the materials.",
          { recipe_name: recipe.name },
        ),
      },
      {
        kind: 'speech',
        character: curatorName,
        text: `You can utilize any of the crafting chambers here, get to work. You've only got the one attempt's ingredients though, so I wish you luck."`,
      },
    ],
    [
      // sublime step
      {
        kind: 'text',
        text: `Opening the cauldron in a burst of steam, you find a shimmering and heaven defying result. A sublime result, your understanding of the crafting process is at a peak.`,
      },
      {
        kind: 'addRecipe',
        recipe: recipe.name,
      },
      {
        kind: 'text',
        text: `Storing your things, you make your way to the ${curatorName} to have your items inspected.`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'smiling',
        text: `"Finished? Let's see the result." He says as he extends a tray for your item. "A sublime result!? How excellent! A result like this will certainly please the requester!"`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'smiling',
        text: `"These sort of results deserves a little extra, all within rules and regulations I assure you."`,
      },
    ],
    [
      // perfect step
      {
        kind: 'text',
        text: `Opening the cauldron in a burst of steam, you find an impressive and perfect item. Your understanding of the crafting process is at a nearly unrivaled level.`,
      },
      {
        kind: 'addRecipe',
        recipe: recipe.name,
      },
      {
        kind: 'text',
        text: `Storing your things, you make your way to the ${curatorName} to have your items inspected.`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'offering',
        text: `"Finished? Let's see the result." He says as he extends a tray for your item. "A perfect result, how pleasing. The result is immaculate, you clearly know your stuff. Here is your reward."`,
      },
    ],
    [
      // basic step
      {
        kind: 'text',
        text: `Opening the cauldron in a burst of steam, you find you've succeeded in the craft.`,
      },
      {
        kind: 'text',
        text: `Storing your things, you make your way to the ${curatorName} to have your items inspected.`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'examining',
        text: `"Finished? Let's see the result." He says as he extends a tray for your item. "A standard result, very well. The result is sufficient, albeit it with a bit of waste. However, this is an acceptable result for a reward."`,
      },
    ],
    [
      // failure step
      {
        kind: 'text',
        text: `Opening the cauldron in a burst of steam and a faint burning smell, you find nothing but ash.`,
      },
      {
        kind: 'text',
        text: `Disappointed, you store your things, you make your way to the ${curatorName} to inform him of the result.`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'startled',
        text: `"Finished? Let's see the result." He says as he extends a tray for your item. "Hmm? Where is it?"`,
      },
      {
        kind: 'speech',
        character: curatorName,
        pose: 'weary',
        text: `Realizing his mistake he continues. "Ah, I see, no success in there? It happens. No success does mean no reward however, so you've paid the price for it. Take it as a lesson for the future."`,
      },
    ],
    getNumericReward(baseCost * 1.4, recipe.realm as Realm, recipe.realmProgress), // favour reward
    piLipCraftingCompanionEncounter,
  );
};

const jiaPlateIMission = craftingEquippableMissionBuilder(jiaPlateRecipe);
const jiaPlateIVMission = craftingEquippableMissionBuilder(jiaPlateIVRecipe);
const jiaPlateVMission = craftingEquippableMissionBuilder(jiaPlateVRecipe);

const sectGarbIMission = craftingEquippableMissionBuilder(sectDiscipleGarbIRecipe);
const sectGarbIIMission = craftingEquippableMissionBuilder(sectDiscipleGarbIIRecipe);
const sectGarbIIIMission = craftingEquippableMissionBuilder(sectDiscipleGarbIIIRecipe);

const vitalPlateIIMission = craftingEquippableMissionBuilder(vitalPlateRecipe);
const vitalPlateIIIMission = craftingEquippableMissionBuilder(vitalPlateIIIRecipe);

const brutalFistRobeIIMission = craftingEquippableMissionBuilder(brutalFistRobeIIRecipe);

const shadowPlateMission = craftingEquippableMissionBuilder(shadowPlateRecipe);

const shadowFanMission = craftingEquippableMissionBuilder(shadowFanRecipe);

const shroudedArcaneWandMission = craftingEquippableMissionBuilder(shroudedArcaneWandRecipe);

const artefactBlankIMission = craftingItemMissionBuilder(artefactBlankIRecipe);
const artefactBlankIIMission = craftingItemMissionBuilder(artefactBlankIIRecipe);
const artefactBlankIIIMission = craftingItemMissionBuilder(artefactBlankIIIRecipe);
const artefactBlankIVMission = craftingItemMissionBuilder(artefactBlankIVRecipe);
const artefactBlankVMission = craftingItemMissionBuilder(artefactBlankVRecipe);

const talismanBlankIMission = craftingItemMissionBuilder(talismanBlankIRecipe);
const talismanBlankIIMission = craftingItemMissionBuilder(talismanBlankIIRecipe);
const talismanBlankIIIMission = craftingItemMissionBuilder(talismanBlankIIIRecipe);
const talismanBlankIVMission = craftingItemMissionBuilder(talismanBlankIVRecipe);
const talismanBlankVMission = craftingItemMissionBuilder(talismanBlankVRecipe);

const clothingBlankIMission = craftingItemMissionBuilder(clothingBlankIRecipe);
const clothingBlankIIMission = craftingItemMissionBuilder(clothingBlankIIRecipe);
const clothingBlankIIIMission = craftingItemMissionBuilder(clothingBlankIIIRecipe);
const clothingBlankIVMission = craftingItemMissionBuilder(clothingBlankIVRecipe);
const clothingBlankVMission = craftingItemMissionBuilder(clothingBlankVRecipe);

const armourBlankIMission = craftingItemMissionBuilder(armourBlankIRecipe);
const armourBlankIIMission = craftingItemMissionBuilder(armourBlankIIRecipe);
const armourBlankIIIMission = craftingItemMissionBuilder(armourBlankIIIRecipe);
const armourBlankIVMission = craftingItemMissionBuilder(armourBlankIVRecipe);
const armourBlankVMission = craftingItemMissionBuilder(armourBlankVRecipe);

const enfeeblingConcoctionIIMission = craftingItemMissionBuilder(enfeeblingConcoctionIIRecipe);
const enfeeblingConcoctionIIIMission = craftingItemMissionBuilder(enfeeblingConcoctionIIIRecipe);
const enfeeblingConcoctionIVMission = craftingItemMissionBuilder(enfeeblingConcoctionIVRecipe);
const enfeeblingConcoctionVMission = craftingItemMissionBuilder(enfeeblingConcoctionVRecipe);

const dissolvingConcoctionIIMission = craftingItemMissionBuilder(dissolvingConcoctionIIRecipe);
const dissolvingConcoctionIIIMission = craftingItemMissionBuilder(dissolvingConcoctionIIIRecipe);
const dissolvingConcoctionIVMission = craftingItemMissionBuilder(dissolvingConcoctionIVRecipe);
const dissolvingConcoctionVMission = craftingItemMissionBuilder(dissolvingConcoctionVRecipe);

const distillationVialIIIMission = craftingItemMissionBuilder(distillationVialIIIRecipe);
const distillationVialIVMission = craftingItemMissionBuilder(distillationVialIVRecipe);

const jiankangDistillationMission = craftingItemMissionBuilder(jiankangDistillationRecipe);

const moonmeldDistillationMission = craftingItemMissionBuilder(moonmeldDistillationRecipe);

const thirstingFibersMission = craftingItemMissionBuilder(thirstingFibersRecipe);

const controlReagentIMission = craftingItemMissionBuilder(controlReagentIRecipe);
const controlReagentIIMission = craftingItemMissionBuilder(controlReagentIIRecipe);
const controlReagentIIIMission = craftingItemMissionBuilder(controlReagentIIIRecipe);
const controlReagentIVMission = craftingItemMissionBuilder(controlReagentIVRecipe);
const controlReagentVMission = craftingItemMissionBuilder(controlReagentVRecipe);

const intensityReagentIMission = craftingItemMissionBuilder(intensityReagentIRecipe);
const intensityReagentIIMission = craftingItemMissionBuilder(intensityReagentIIRecipe);
const intensityReagentIIIMission = craftingItemMissionBuilder(intensityReagentIIIRecipe);
const intensityReagentIVMission = craftingItemMissionBuilder(intensityReagentIVRecipe);
const intensityReagentVMission = craftingItemMissionBuilder(intensityReagentVRecipe);

const unstableInsightReagentIMission = craftingItemMissionBuilder(unstableInsightReagentIRecipe);
const unstableInsightReagentIIMission = craftingItemMissionBuilder(unstableInsightReagentIIRecipe);
const unstableInsightReagentIIIMission = craftingItemMissionBuilder(
  unstableInsightReagentIIIRecipe,
);
const unstableInsightReagentIVMission = craftingItemMissionBuilder(unstableInsightReagentIVRecipe);
const unstableInsightReagentVMission = craftingItemMissionBuilder(unstableInsightReagentVRecipe);

const healingPillIMission = craftingPillMissionBuilder(healingPillRecipeBodyForging);
const healingPillIIMission = craftingPillMissionBuilder(healingPillRecipeII);
const healingPillIIIMission = craftingPillMissionBuilder(healingPillRecipeIII);
const healingPillIVMission = craftingPillMissionBuilder(healingPillRecipeIV);
const healingPillVMission = craftingPillMissionBuilder(healingPillRecipeV);

const ironskinPillIMission = craftingPillMissionBuilder(ironskinPillIRecipe);
const ironskinPillIIMission = craftingPillMissionBuilder(ironskinPillIIRecipe);
const ironskinPillIIIMission = craftingPillMissionBuilder(ironskinPillIIIRecipe);
const ironskinPillIVMission = craftingPillMissionBuilder(ironskinPillIVRecipe);
const ironskinPillVMission = craftingPillMissionBuilder(ironskinPillVRecipe);

const innerFuryPillIMission = craftingPillMissionBuilder(innerFuryPillRecipeBodyForging);
const innerFuryPillIIMission = craftingPillMissionBuilder(innerFuryPillIIRecipe);
const innerFuryPillIIIMission = craftingPillMissionBuilder(innerFuryPillIIIRecipe);
const innerFuryPillIVMission = craftingPillMissionBuilder(innerFuryPillIVRecipe);
const innerFuryPillVMission = craftingPillMissionBuilder(innerFuryPillVRecipe);

const regenPillIMission = craftingPillMissionBuilder(regenPillRecipeI);
const regenPillIIMission = craftingPillMissionBuilder(regenPillRecipeII);
const regenPillIIIMission = craftingPillMissionBuilder(regenPillRecipeIII);
const regenPillIVMission = craftingPillMissionBuilder(regenPillRecipeIV);
const regenPillVMission = craftingPillMissionBuilder(regenPillRecipeV);

const recuperationPillIMission = craftingPillMissionBuilder(recuperationPillRecipeBodyForging);
const recuperationPillIIMission = craftingPillMissionBuilder(recuperationPillRecipeMeridianOpening);
const recuperationPillIIIMission = craftingPillMissionBuilder(recuperationPillRecipeIII);
const recuperationPillIVMission = craftingPillMissionBuilder(recuperationPillRecipeIV);
const recuperationPillVMission = craftingPillMissionBuilder(recuperationPillRecipeV);

const insightPillIMission = craftingPillMissionBuilder(insightPillRecipeI);
const insightPillIIMission = craftingPillMissionBuilder(insightPillRecipeII);
const insightPillIIIMission = craftingPillMissionBuilder(insightPillRecipeIII);
const insightPillIVMission = craftingPillMissionBuilder(insightPillRecipeIV);
const insightPillVMission = craftingPillMissionBuilder(insightPillRecipeV);

const breakthroughPillIMission = craftingPillMissionBuilder(bottleneckBreakthroughPillIRecipe);
const breakthroughPillIIMission = craftingPillMissionBuilder(bottleneckBreakthroughPillIIRecipe);
const breakthroughPillIIIMission = craftingPillMissionBuilder(bottleneckBreakthroughPillIIIRecipe);
const breakthroughPillIVMission = craftingPillMissionBuilder(bottleneckBreakthroughPillIVRecipe);
const breakthroughPillVMission = craftingPillMissionBuilder(bottleneckBreakthroughPillVRecipe);

const craftedControlPillIMission = craftingPillMissionBuilder(craftedControlPillRecipeI);
const craftedControlPillIIMission = craftingPillMissionBuilder(craftedControlPillRecipeII);
const craftedControlPillIIIMission = craftingPillMissionBuilder(craftedControlPillRecipeIII);
const craftedControlPillIVMission = craftingPillMissionBuilder(craftedControlPillRecipeIV);
const craftedControlPillVMission = craftingPillMissionBuilder(craftedControlPillRecipeV);

const craftedIntensityPillIMission = craftingPillMissionBuilder(craftedIntensityPillRecipeI);
const craftedIntensityPillIIMission = craftingPillMissionBuilder(craftedIntensityPillRecipeII);
const craftedIntensityPillIIIMission = craftingPillMissionBuilder(craftedIntensityPillRecipeIII);
const craftedIntensityPillIVMission = craftingPillMissionBuilder(craftedIntensityPillRecipeIV);
const craftedIntensityPillVMission = craftingPillMissionBuilder(craftedIntensityPillRecipeV);

const coreDemonPillCraftingMission = craftingPillMissionBuilder(coreDemonPillRecipe);

export const pillCraftingMissionsI = [
  healingPillIMission,
  recuperationPillIMission,
  breakthroughPillIMission,
  ironskinPillIMission,
  innerFuryPillIMission,
  regenPillIMission,
  insightPillIMission,
  craftedControlPillIMission,
  craftedIntensityPillIMission,
];
export const pillCraftingMissionsII = [
  healingPillIIMission,
  recuperationPillIIMission,
  breakthroughPillIIMission,
  ironskinPillIIMission,
  innerFuryPillIIMission,
  regenPillIIMission,
  insightPillIIMission,
  craftedControlPillIIMission,
  craftedIntensityPillIIMission,
];
export const pillCraftingMissionsIII = [
  healingPillIIIMission,
  recuperationPillIIIMission,
  breakthroughPillIIIMission,
  ironskinPillIIIMission,
  innerFuryPillIIIMission,
  regenPillIIIMission,
  insightPillIIIMission,
  craftedControlPillIIIMission,
  craftedIntensityPillIIIMission,
];
export const pillCraftingMissionsIV = [
  healingPillIVMission,
  recuperationPillIVMission,
  breakthroughPillIVMission,
  coreDemonPillCraftingMission,
  ironskinPillIVMission,
  innerFuryPillIVMission,
  regenPillIVMission,
  insightPillIVMission,
  craftedControlPillIVMission,
  craftedIntensityPillIVMission,
];
export const pillCraftingMissionsV = [
  healingPillVMission,
  recuperationPillVMission,
  breakthroughPillVMission,
  ironskinPillVMission,
  innerFuryPillVMission,
  regenPillVMission,
  insightPillVMission,
  craftedControlPillVMission,
  craftedIntensityPillVMission,
];

export const itemCraftingMissionsI = [
  artefactBlankIMission,
  talismanBlankIMission,
  clothingBlankIMission,
  armourBlankIMission,
  jiaPlateIMission,
  sectGarbIMission,
  controlReagentIMission,
  intensityReagentIMission,
  unstableInsightReagentIMission,
];
export const itemCraftingMissionsII = [
  artefactBlankIIMission,
  talismanBlankIIMission,
  clothingBlankIIMission,
  armourBlankIIMission,
  enfeeblingConcoctionIIMission,
  dissolvingConcoctionIIMission,
  sectGarbIIMission,
  vitalPlateIIMission,
  brutalFistRobeIIMission,
  controlReagentIIMission,
  intensityReagentIIMission,
  unstableInsightReagentIIMission,
];
export const itemCraftingMissionsIII = [
  artefactBlankIIIMission,
  talismanBlankIIIMission,
  clothingBlankIIIMission,
  armourBlankIIIMission,
  enfeeblingConcoctionIIIMission,
  dissolvingConcoctionIIIMission,
  jiankangDistillationMission,
  distillationVialIIIMission,
  sectGarbIIIMission,
  vitalPlateIIIMission,
  shadowPlateMission,
  shadowFanMission,
  controlReagentIIIMission,
  intensityReagentIIIMission,
  unstableInsightReagentIIIMission,
];
export const itemCraftingMissionsIV = [
  artefactBlankIVMission,
  talismanBlankIVMission,
  clothingBlankIVMission,
  armourBlankIVMission,
  enfeeblingConcoctionIVMission,
  dissolvingConcoctionIVMission,
  thirstingFibersMission,
  moonmeldDistillationMission,
  distillationVialIVMission,
  jiaPlateIVMission,
  shroudedArcaneWandMission,
  controlReagentIVMission,
  intensityReagentIVMission,
  unstableInsightReagentIVMission,
];
export const itemCraftingMissionsV = [
  artefactBlankVMission,
  talismanBlankVMission,
  clothingBlankVMission,
  armourBlankVMission,
  enfeeblingConcoctionVMission,
  dissolvingConcoctionVMission,
  jiaPlateVMission,
  controlReagentVMission,
  intensityReagentVMission,
  unstableInsightReagentVMission,
];

export const craftingMissions = [
  ...pillCraftingMissionsI,
  ...pillCraftingMissionsII,
  ...pillCraftingMissionsIII,
  ...pillCraftingMissionsIV,
  ...pillCraftingMissionsV,
  ...itemCraftingMissionsI,
  ...itemCraftingMissionsII,
  ...itemCraftingMissionsIII,
  ...itemCraftingMissionsIV,
  ...itemCraftingMissionsV,
];

export const sectMissions = [
  ...sectMissionsI,
  ...sectMissionsII,
  ...sectMissionsIII,
  ...sectMissionsIV,
  ...sectMissionsV,
];
