import { createHuntQuest, createPackQuest } from '../../../util/combatQuestHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { createZiLiangQuestBoardEncounter } from '../../characters/ziLiang/questBoardEncounters/questBoardEncounter';
import { createAeiMaQuestBoardEncounter } from '../../characters/aeiMa/questBoardEncounters/questBoardEncounter';
import {
  jiaoRestStopName,
  jingdiRiseName,
  northernRoadName,
  shanluFoothillsName,
} from '../../locations/locationNames';
import { caojing } from '../../monsters/qiCondensation/caojing';
import { geziKite } from '../../monsters/qiCondensation/geziKite';
import { maLingzhu } from '../../monsters/qiCondensation/malingzhu';
import { maLingzhuLord } from '../../monsters/qiCondensation/malingzhuLord';
import { yingKite } from '../../monsters/qiCondensation/yingKite';

const maLingzhuPack = createPackQuest(
  maLingzhu,
  northernRoadName,
  'An especially large herd of Ma Lingzhu have been ravaging the northern road, causing constant, expensive damage and leaving multiple caravans stranded whilst they await the repairs. Go hunt the herd down, and put a stop to their rampage.',
  "It isn't hard to track down the herd of Ma Lingzhu. The trail left behind the herd is clear enough that even the blind could follow it. Soon, you are on top of them, and ready to strike. No more will the rampage across the northern road.",
  getNumericReward(500, 'qiCondensation', 'Early'),
  1,
  jiaoRestStopName,
  'exalted',
);

const maLinzhuLordAlpha = createHuntQuest(
  maLingzhuLord,
  northernRoadName,
  'Reports have come in that a Lingzhu Lord has started to go beyond its limits, and push towards a breakthrough. Such a beast would be devastating to trade along the northern road, so track it down and slay it before it can be successful.',
  "A whinnying shriek marks the arrival of your target, the engorged beast stampeding across a wide field towards you. Qi pulses from it in great waves, and its eyes are fixed hungrily on you. It seems you aren't the only one on the hunt.",
  getNumericReward(510, 'qiCondensation', 'Early'),
  1,
  jiaoRestStopName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('qiCondensation'),
    createAeiMaQuestBoardEncounter('qiCondensation'),
  ],
);

const caojingPack = createPackQuest(
  caojing,
  shanluFoothillsName,
  'A number of caravans have been destroyed of late, with the survivors telling of the very vegetation around the road coming to life and attacking them. This sounds like the work of a pack of Caojing, so go to the attack site and wipe out the perpetrators.',
  'The destroyed remains of a caravan, covered in what looks like bushes, marks the site of the reported attacks. As you approach, however, the bushes shift, then spring from their perches towards you. Not bushes at all, but the pack of Caojing themselves. Which is ideal, because it will save you hunting them down yourself.',
  getNumericReward(500, 'qiCondensation', 'Early'),
  1,
  jiaoRestStopName,
  'exalted',
);

const geziKiteAlpha = createHuntQuest(
  geziKite,
  jingdiRiseName,
  'Reports of a colossal bird attacking traders has trickled in, with further reports putting its nest in the Jingdi Rise. If such reports are true, then it can only mean a kite that has gathered enough qi to push beyond its limits. Such a beast is a threat to all, so slay it.',
  'A shadow flickers across the ground, racing toward you. The sun glares in your eyes as you squint up, trying to make out the source. Then, suddenly, a giant wing blots out the light and allows you to see the beast in all its majestic glory. Only for a moment, however, before it dives towards you, talons outstretched.',
  getNumericReward(550, 'qiCondensation', 'Middle'),
  1,
  jiaoRestStopName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('qiCondensation'),
    createAeiMaQuestBoardEncounter('qiCondensation'),
  ],
);

const yingKiteAlpha = createHuntQuest(
  yingKite,
  jingdiRiseName,
  'Dozens of corpses have been reported along the edges of the Jingdi Rise, torn apart and anything with even a hint of qi within it consumed. The talon markings and tufts of down left behind point towards a Ying Kite, at the very peak of its realm. Hunt the beast down and slay it, before it can push towards breaking through.',
  'You are exploring the latest site of attacks, shredded bodies littering the ground around you, when a strange rushing sound catches your attention. Then, a massive feathered figure slams into the ground beside you, before out an ear-piercing screech and springing forward to attack.',
  getNumericReward(550, 'qiCondensation', 'Middle'),
  1,
  jiaoRestStopName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('qiCondensation'),
    createAeiMaQuestBoardEncounter('qiCondensation'),
  ],
);

export const jiaoRestStopRequests = [
  maLingzhuPack,
  maLinzhuLordAlpha,
  caojingPack,
  geziKiteAlpha,
  yingKiteAlpha,
];
