import { createDeliveryQuest } from '../../../util/missionHallHelpers';
import { createHuntQuest, createPackQuest } from '../../../util/combatQuestHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { genericMaleCultivator } from '../../characters/genericMaleCultivator1';
import { createZiLiangQuestBoardEncounter } from '../../characters/ziLiang/questBoardEncounters/questBoardEncounter';
import { createAeiMaQuestBoardEncounter } from '../../characters/aeiMa/questBoardEncounters/questBoardEncounter';
import { boilingBreathPill } from '../../items/treasure/boilingBreathPill';
import {
  boilingDepthsName,
  crystalShoreName,
  feitengLakeName,
} from '../../locations/locationNames';
import { jirouqie } from '../../monsters/meridianOpening/jirouqie';
import { kongyu } from '../../monsters/meridianOpening/kongyu';
import { taoheti } from '../../monsters/meridianOpening/taoheti';
import { yaoyu } from '../../monsters/meridianOpening/yaoyu';

export const taohetiAlpha = createHuntQuest(
  taoheti,
  feitengLakeName,
  'A particularly large Taoheti has been harassing fishermen on the Feiteng Lake, injuring almost a dozen. It is only a matter of time before there are deaths. Slay it before that can happen.',
  'A commotion drifts over the ever-present bubbling of the lake, frantic shouting and roars. You race towards it to find a pair of fishermen desperately fending off a sleek shape that slips in and out of the water around them, firing jets of water as it does so. With your own shout, you enter the fray.',
  getNumericReward(400, 'meridianOpening', 'Early'),
  1,
  crystalShoreName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('meridianOpening'),
    createAeiMaQuestBoardEncounter('meridianOpening'),
  ],
);

export const jiroquiePack = createPackQuest(
  jirouqie,
  feitengLakeName,
  'A flock of Jirouqie have nested on one of the island spits that pierce the Feiteng Lake, one that is normally a prime spot for fishing. Slay them so the location can be used once again.',
  'You carefully approach the reported location of the Jirouqie flock, using the bubbling water as cover for your advance. Droppings, bones, and other detritus marks the nest of the beasts, shortly followed by the hulking figure of one of their number distracted by gnawing on a fish carcass. And that is when you strike.',
  getNumericReward(400, 'meridianOpening', 'Early'),
  1,
  crystalShoreName,
  'exalted',
);

export const kongyuAlpha = createHuntQuest(
  kongyu,
  boilingDepthsName,
  'A prime diving location in the Feiteng Lake, the source of some of the most beautiful corals that are always in high demand, has been taken as the residence of an engorged Kongyu. Slay it.',
  'The hulking figure of the Kongyu, brimming with qi, floats lazily over the shimmering expanse of corals. The lord of its little domain, comfortable in the power its peak realm affords it. A confidence you are going to break.',
  getNumericReward(450, 'meridianOpening', 'Middle'),
  1,
  crystalShoreName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('meridianOpening'),
    createAeiMaQuestBoardEncounter('meridianOpening'),
  ],
);

export const yaoyuAlpha = createHuntQuest(
  yaoyu,
  boilingDepthsName,
  'It is said that the larger the Yaoyu, the more delicious its meat tastes. An especially large specimen has been spotted, but its power has proved too much for the previous hunters who tried their luck. Slay it.',
  'Broken spears and bloody remains marks the lair of the Yaoyu, the remnants of the previous hunters who tried to claim its valuable meat. You, however, will not fall like them. Full of confidence, you swim inside to face the beast.',
  getNumericReward(450, 'meridianOpening', 'Middle'),
  1,
  crystalShoreName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('meridianOpening'),
    createAeiMaQuestBoardEncounter('meridianOpening'),
  ],
);

export const boilingBreathPillDelivery = createDeliveryQuest(
  crystalShoreName,
  `Building resistance to enter the Feiteng Lake's depths is a dangerous, painful, and costly process. There are always more people that are willing to pay for the required ${boilingBreathPill.name}'s to help the process along. Deliver a set.`,
  [
    {
      kind: 'text',
      text: 'As you approach the Boiling Pool, a young cultivator waves you over.',
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'offering',
      text: `"Finally! I've been waiting for you. Here, the payment."`,
    },
  ],
  boilingBreathPill,
  3,
  [
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'weary',
      text: `"Now, I guess it's time to step in..." He sighs, grimacing in anticipation. "No sense putting it off any longer. Thank you, cultivator."`,
    },
  ],
  getNumericReward(450, 'meridianOpening', 'Middle'),
  1,
  crystalShoreName,
  'exalted',
);

export const crystalShoreRequests = [
  taohetiAlpha,
  jiroquiePack,
  kongyuAlpha,
  yaoyuAlpha,
  boilingBreathPillDelivery,
];
