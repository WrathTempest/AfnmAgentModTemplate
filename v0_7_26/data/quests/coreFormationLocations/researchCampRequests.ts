import { createHuntQuest, createPackQuest } from '../../../util/combatQuestHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import {
  beastFilledRuinsName,
  buzzingRuinsName,
  clockworkForgeRuinsName,
  collapsedRuinsName,
  mechanizedRuinsName,
  researchCampName,
  wastelandWorkshopName,
} from '../../locations/locationNames';
import { azuriteOverseer } from '../../monsters/coreFormation/azuriteOverseer';
import { bladeBall } from '../../monsters/coreFormation/bladeBall';
import { madForgespirit } from '../../monsters/coreFormation/madForgeSpirit';
import { stoneBee } from '../../monsters/coreFormation/stoneBee';
import { dunlong } from '../../monsters/coreFormation/dunLong';
import { shashe } from '../../monsters/coreFormation/shashe';
import { xiezi } from '../../monsters/coreFormation/xiezi';
import { shamen } from '../../monsters/coreFormation/shamen';
import { createZiLiangQuestBoardEncounter } from '../../characters/ziLiang/questBoardEncounters/questBoardEncounter';
import { createAeiMaQuestBoardEncounter } from '../../characters/aeiMa/questBoardEncounters/questBoardEncounter';

export const madForgeSpiritAlpha = createHuntQuest(
  madForgespirit,
  wastelandWorkshopName,
  `We've heard of your exploits in the Workshop nearby. We sent a team within and they came back warning of a much fiercer spirit causing havoc. Enter and put a stop to it, so we may continue our research.`,
  `A desolate and lonely voice echoes out as you approach. "How could you ABANDON US?? YOU BETRAYER!" Faced with a terrifying roar, it becomes apparent this spirit isn't the same as the others.`,
  getNumericReward(800, 'coreFormation', 'Late'),
  1,
  researchCampName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('coreFormation'),
    createAeiMaQuestBoardEncounter('coreFormation'),
  ],
);

export const azuriteOverseerAlpha = createHuntQuest(
  azuriteOverseer,
  clockworkForgeRuinsName,
  `We've heard of the progress you made within the old puppet factory. We wish to learn more of the makeup of the ancient automations, but it seems theres still security systems triggering when entered. Go and remove the automaton causing a roadblock to our research.`,
  `A jumbled mess of intelligible words is heard as you approach. Upon arriving in front of the massive puppet, it stops and analyzes you, it's eyes flashing before blaring in a booming voice "INTRUDER DETECTED. AUTHORIZED LETHAL FORCE. ELIMINATING THREAT."`,
  getNumericReward(870, 'coreFormation', 'Late'),
  1,
  researchCampName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('coreFormation'),
    createAeiMaQuestBoardEncounter('coreFormation'),
  ],
);

export const bladeBallAlpha = createHuntQuest(
  bladeBall,
  mechanizedRuinsName,
  `Our researchers are impressed with your antics within the Mechanized Ruins. We'd like to explore it as well, but our passage forward was blocked by an uncontrollable dancing weapon of sorts. Enter and dispatch the problem for us.`,
  `The sounds of metal scraping on metal and clanging ring out as you approach. A ball of blades larger than you've yet seen in these ruins seemingly reacts to your arrival and shoots toward you.`,
  getNumericReward(680, 'coreFormation', 'Late'),
  1,
  researchCampName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('coreFormation'),
    createAeiMaQuestBoardEncounter('coreFormation'),
  ],
);

export const stoneBeeAlpha = createHuntQuest(
  stoneBee,
  buzzingRuinsName,
  `Recently the number of beasts within the buzzing ruins has thinned, however attempts to proceed deeper has been thwarted by a larger that usual bee. Enter and defeat that creature so we may proceed with our research.`,
  `Passing through the ruins you hear a buzzing becoming more distinct as you go. Arriving at a chamber, a massive Stone Bee turns as you enter, going berserk soon after.`,
  getNumericReward(630, 'coreFormation', 'Middle'),
  1,
  researchCampName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('coreFormation'),
    createAeiMaQuestBoardEncounter('coreFormation'),
  ],
);

export const dunLongAlpha = createHuntQuest(
  dunlong,
  collapsedRuinsName,
  `A team recently returned from the Collapsed Ruin, speaking of a powerful Dun Long having slithered in and preventing others from entering. Travel to the ruins and remove the threat to our researchers.`,
  `A sharp and piercing hiss echoes as you enter. A massive Dun Long burrows out from the ground directly in front of you, intent on making you its next meal.`,
  getNumericReward(600, 'coreFormation', 'Middle'),
  1,
  researchCampName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('coreFormation'),
    createAeiMaQuestBoardEncounter('coreFormation'),
  ],
);

export const shasheAlpha = createHuntQuest(
  shashe,
  collapsedRuinsName,
  `A team recently returned from the Collapsed Ruin, speaking of a powerful Shashe having burrowed in and preventing others from entering. Travel to the ruins and remove the threat to our researchers.`,
  `A tremor is felt as you see shifting dirt and sand approaching you. Without a sound a massive Shashe shoots from the ground suddenly, narrowly missing you. It seems that the both of you are the hunters now.`,
  getNumericReward(600, 'coreFormation', 'Middle'),
  1,
  researchCampName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('coreFormation'),
    createAeiMaQuestBoardEncounter('coreFormation'),
  ],
);

export const xieziAlpha = createHuntQuest(
  xiezi,
  beastFilledRuinsName,
  `A scouting escort has sent reports from the Beast-Filled Ruin. An incredibly aggressive Xiezi has taken up residence with the ruins. Travel there and defeat that venomous beast, so we may continue our research.`,
  `Approaching carefully, you see the Xiezi resting just within the ruins. As you enter, the beast clambers up and roars, threatening you with its venomous tail.`,
  getNumericReward(580, 'coreFormation', 'Early'),
  1,
  researchCampName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('coreFormation'),
    createAeiMaQuestBoardEncounter('coreFormation'),
  ],
);

export const shamenAlpha = createHuntQuest(
  shamen,
  beastFilledRuinsName,
  `A scouting escort has sent reports from the Beast-Filled Ruin. An incredibly aggressive Shamen has taken up residence with the ruins. Travel there and defeat that thick scaled beast, so we may continue our research.`,
  `As you carefully enter the ruins, suddenly the surroundings are shaking as you hear booming steps approach. The massive Shamen stares menacingly as it stalks towards you, its hardened scales and sharp claws an ample reminder of the might it wields.`,
  getNumericReward(580, 'coreFormation', 'Early'),
  1,
  researchCampName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('coreFormation'),
    createAeiMaQuestBoardEncounter('coreFormation'),
  ],
);

export const dunlongHorde = createPackQuest(
  dunlong,
  researchCampName,
  "Scouts report that a pack of Dunlong have been sniffing around the edges of the research camp. If we let them continue, it's only a matter of time before they attack us for real. Wipe them out before that happens.",
  "A scout guides you to the edge of the camp, where you see a pack of Dunlong's circling. Hunger dances in their eyes, and the moment you step into their view they let out roars and dart forward to attack.",
  getNumericReward(600, 'coreFormation', 'Early'),
  1,
  researchCampName,
  'exalted',
);

export const shasheHorde = createPackQuest(
  shashe,
  researchCampName,
  "Scouts report that a pack of Shashe have been sniffing around the edges of the research camp. If we let them continue, it's only a matter of time before they attack us for real. Wipe them out before that happens.",
  "A scout guides you to the edge of the camp, where you see a pack of Shashe's circling. Hunger dances in their eyes, and the moment you step into their view they let out roars and dart forward to attack.",
  getNumericReward(600, 'coreFormation', 'Early'),
  1,
  researchCampName,
  'exalted',
);

export const researchCampRequests = [
  dunLongAlpha,
  shasheAlpha,
  xieziAlpha,
  shamenAlpha,
  stoneBeeAlpha,
  bladeBallAlpha,
  azuriteOverseerAlpha,
  madForgeSpiritAlpha,
  dunlongHorde,
  shasheHorde,
];
