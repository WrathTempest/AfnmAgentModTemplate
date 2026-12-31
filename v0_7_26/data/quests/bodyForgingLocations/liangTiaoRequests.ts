import { createHuntQuest, createPackQuest } from '../../../util/combatQuestHelpers';
import {
  ancestralBarrowsName,
  liangTiaoVillageName,
  lingyuMoorName,
  shouPlainsName,
} from '../../locations/locationNames';
import { poeyu } from '../../monsters/bodyForging/poeyu';
import { hungryGhoul } from '../../monsters/bodyForging/hungryGhoul';
import { lingyuLurker } from '../../monsters/bodyForging/lingyuLurker';
import { restlessAncestor } from '../../monsters/bodyForging/restlessAncestor';
import { xiaobu } from '../../monsters/bodyForging/xiaobu';
import { getNumericReward } from '../../../util/getNumericReward';
import { createZiLiangQuestBoardEncounter } from '../../characters/ziLiang/questBoardEncounters/questBoardEncounter';
import { createAeiMaQuestBoardEncounter } from '../../characters/aeiMa/questBoardEncounters/questBoardEncounter';

export const poeyuAlpha = createHuntQuest(
  poeyu,
  lingyuMoorName,
  'A Poeyu Alpha has been spotted in the Lingyu Moor, close to breaking through to the next realm. Such a beast would be devastating to the area, so hunt it down.',
  'You enter the Lingyu Moor, following the winding paths through the waterlogged terrain to the usual haunts of the Poeyu. Then, you sense it. Qi in greater concentrations than should be in this region, pulsing out from a beast on the hunt. This is the target you are here to slay.',
  getNumericReward(550, 'bodyForging', 'Middle'),
  1,
  liangTiaoVillageName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('bodyForging'),
    createAeiMaQuestBoardEncounter('bodyForging'),
  ],
);

export const lurkerPack = createPackQuest(
  lingyuLurker,
  lingyuMoorName,
  "A pack of Lurkers have been forming in the Lingyu Moor, working together with dangerous unity, putting the safety of the region's travellers at risk. Wipe them out.",
  'A pack of the size the request mentioned is not hard to find, the chattering cries of the beasts resounding over the normally silent waterlogged ground.',
  getNumericReward(550, 'bodyForging', 'Middle'),
  1,
  liangTiaoVillageName,
  'exalted',
);

export const hungryGhoulAlpha = createHuntQuest(
  hungryGhoul,
  ancestralBarrowsName,
  'Reports have come out of the Ancestral Barrows that a Ghoul Alpha has found a way to feed on the formations that keep the barrows standing, growing terribly strong in the process. Hunt it down.',
  'A dip in the ambient qi of the barrows clues you in to the location of your target, and you follow it. Eventually, you reach a room with a giant rent in the wall, revealing glowing inscriptions on the material beneath. Standing before the wall is a ghoul, its maw open wide, sucking the qi from the exposed formation. This is your target.',
  getNumericReward(550, 'bodyForging', 'Middle'),
  1,
  liangTiaoVillageName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('bodyForging'),
    createAeiMaQuestBoardEncounter('bodyForging'),
  ],
);

export const ancestorAlpha = createHuntQuest(
  restlessAncestor,
  ancestralBarrowsName,
  'One of the Restless Ancestor spirits in the Ancestral Barrows has started to exhibit signs of qi instability, maddening it and raising its threat to the level of an alpha. Before it gets further out of hand and turns demonic, slay it.',
  'The rancid qi odour of the Ancestor Alpha immediately rankles your nose as you enter the Ancestral Barrows. As the scent grows stronger, it is joined by a low wailing and then an unsettling glow. Then, around the corner of a corridor, comes your target.',
  getNumericReward(550, 'bodyForging', 'Middle'),
  1,
  liangTiaoVillageName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('bodyForging'),
    createAeiMaQuestBoardEncounter('bodyForging'),
  ],
);

export const xiaobuPack = createPackQuest(
  xiaobu,
  shouPlainsName,
  'A herd of Xiaobu have been stampeding throughout the Shou Plains, destroying caravans and tearing up the roads. Such a menace needs to be stopped. Hunt them down and wipe them out.',
  'The tracks the Xiaobu pack made are easy to follow, and before long you are atop the pack itself.',
  getNumericReward(400, 'bodyForging', 'Early'),
  1,
  liangTiaoVillageName,
  'exalted',
);

export const liangTiaoRequests = [
  poeyuAlpha,
  hungryGhoulAlpha,
  lurkerPack,
  ancestorAlpha,
  xiaobuPack,
];
