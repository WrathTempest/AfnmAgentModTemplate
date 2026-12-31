import { createHuntQuest, createPackQuest } from '../../../util/combatQuestHelpers';
import { ratascar } from '../../monsters/bodyForging/ratascar';
import {
  crossroadsName,
  heianForestName,
  shouPlainsName,
  xiDianOutpostName,
} from '../../locations/locationNames';
import { niaoster } from '../../monsters/bodyForging/niaoster';
import { wenziao } from '../../monsters/bodyForging/wenziao';
import { leachong } from '../../monsters/bodyForging/leachong';
import { gorashi } from '../../monsters/bodyForging/gorashi';
import { getNumericReward } from '../../../util/getNumericReward';
import { createZiLiangQuestBoardEncounter } from '../../characters/ziLiang/questBoardEncounters/questBoardEncounter';
import { createAeiMaQuestBoardEncounter } from '../../characters/aeiMa/questBoardEncounters/questBoardEncounter';

export const ratascarAlpha = createHuntQuest(
  ratascar,
  crossroadsName,
  'Reports have come in about a Ratascar on the threshold of breaking through to the Meridian Opening realm, and a threat like that cannot be allowed to fester. Go slay the beast.',
  "A wide trail of blood and torn earth leads you through the crossroads, right to the back of a Ratascar, its loathsome form swollen and engorged with qi. There's a potential to it, like it will tip over some threshold at any moment. If you don't slay it here, it truly will break through.",
  getNumericReward(400, 'bodyForging', 'Early'),
  1,
  xiDianOutpostName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('bodyForging'),
    createAeiMaQuestBoardEncounter('bodyForging'),
  ],
);

export const gorashiAlpha = createHuntQuest(
  gorashi,
  crossroadsName,
  "We've been analysing some traces of saliva and fur found in the Crossroads what contain an abnormally high concentration of qi, and come to the conclusion that they must have come from a Gorashi Alpha. Such a beast is a threat to all travellers in the region, so slay it.",
  'A rumbling growl splits the air, so loud it feels like it shakes your very bones. Over the hill beside you looms the figure of a Gorashi, swollen to massive proportions by the qi rampaging through it. Then, it charges.',
  getNumericReward(450, 'bodyForging', 'Early'),
  1,
  xiDianOutpostName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('bodyForging'),
    createAeiMaQuestBoardEncounter('bodyForging'),
  ],
);

export const niaosterAlpha = createHuntQuest(
  niaoster,
  shouPlainsName,
  'Numerous caravans have been lost of late, their survivors telling tales of flashes of red feathers and a shrill screech before something tore their companions to pieces. Such a description sure sounds like a Niaoster Alpha, so go to the Shou Plains and end its rampage for good.',
  'You barely have time to respond before something strikes at you from the side, a great figure of red feathers and flashing claws. It seems the Niaoster Alpha has found you before you could find it.',
  getNumericReward(500, 'bodyForging', 'Early'),
  1,
  xiDianOutpostName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('bodyForging'),
    createAeiMaQuestBoardEncounter('bodyForging'),
  ],
);

export const wenziaoPack = createPackQuest(
  wenziao,
  heianForestName,
  'A swarm of wenziao have been harassing travellers as far inland as the Shou Plains, their appetites and daring growing bolder by the day. Go to the source and wipe them out.',
  'The dull hum of heavy wings vibrates through the forest, the very air shuddering as the sound grows louder and louder. Then the swarm bursts from the branches above, dropping straight down on top of you.',
  getNumericReward(500, 'bodyForging', 'Early'),
  1,
  xiDianOutpostName,
  'exalted',
);

export const leachongAlpha = createHuntQuest(
  leachong,
  heianForestName,
  'There have a disturbing sequence of rumours recently, that those who venture into the Heian Forest at beset by an invisible creature. Such a beast could be a Leachong Alpha. Slay it.',
  'It is only the rustling of leaves to your side that warns you of an attack. Springing back, the ground where you were standing explodes as something smashes down. The Leachong Alpha has found you, it seems.',
  getNumericReward(500, 'bodyForging', 'Early'),
  1,
  xiDianOutpostName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('bodyForging'),
    createAeiMaQuestBoardEncounter('bodyForging'),
  ],
);

export const xidianOutpostRequests = [
  ratascarAlpha,
  niaosterAlpha,
  wenziaoPack,
  leachongAlpha,
  gorashiAlpha,
];
