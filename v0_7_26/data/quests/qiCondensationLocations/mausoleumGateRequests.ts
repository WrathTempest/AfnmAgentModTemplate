import { createHuntQuest, createPackQuest } from '../../../util/combatQuestHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { createZiLiangQuestBoardEncounter } from '../../characters/ziLiang/questBoardEncounters/questBoardEncounter';
import { createAeiMaQuestBoardEncounter } from '../../characters/aeiMa/questBoardEncounters/questBoardEncounter';
import {
  shanluFoothillsName,
  shenHendaCityName,
  sinnersPitName,
  valleyOfHungrySoulsName,
} from '../../locations/locationNames';
import { degui } from '../../monsters/qiCondensation/degui';
import { hucao } from '../../monsters/qiCondensation/hucao';
import { linghunTorchbearer } from '../../monsters/qiCondensation/linghunTorchbearer';
import { soulHoarder } from '../../monsters/qiCondensation/soulHoarder';

const hucaoPack = createPackQuest(
  hucao,
  shanluFoothillsName,
  'Hucao fur is in great demand as of late, a trend brought about by the new set of designs of the Caifeng weavers. This request is to slay the beasts, then leave the furs on their bodies for the requester to harvest.',
  'A chorus of yipping barks sounds through the air before a swarm of red-furred beasts burst from the undergrowth, quickly surrounding you with hunger in their eyes.',
  getNumericReward(500, 'qiCondensation', 'Early'),
  1,
  shenHendaCityName,
  'exalted',
);

const soulHoarderAlpha = createHuntQuest(
  soulHoarder,
  valleyOfHungrySoulsName,
  'A recent spate of deaths around the Valley of Hungry Souls has left too much food for the creatures that inhabit it. Reports are that a Soul Hoarder, far more powerful than they should ever be allowed to become, is now drifting through the rocks. Destroy it before it can grow any more dangerous.',
  'The gloom of the valley is suddenly banished by the emergence of... something from the rock, misshapen clumps of glowing matter spinning around its bulbous central form. An awareness from the thing focuses on you, sees you, and grows immediately ravenous. A fight, it sees, is at hand.',
  getNumericReward(550, 'qiCondensation', 'Middle'),
  1,
  shenHendaCityName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('qiCondensation'),
    createAeiMaQuestBoardEncounter('qiCondensation'),
  ],
);

const deguiAlpha = createHuntQuest(
  degui,
  valleyOfHungrySoulsName,
  'A Degui has been spotted in the Valley of Hungry Souls, larger and more dangerous than can be left to roam free. The longer the creatures live, the more they learn to twist living souls, so destroying this threat is of the utmost priority.',
  'A mournful howl drifts through the mists that fill the valley, before a strange mass of qi floats into view. Fluttering, fabric-like wings of soul-stuff made form shroud it, reaching towards you with a hunger that fills you with dread. Instinctively, you know that allowing this thing to touch you would be dangerous.',
  getNumericReward(550, 'qiCondensation', 'Middle'),
  1,
  shenHendaCityName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('qiCondensation'),
    createAeiMaQuestBoardEncounter('qiCondensation'),
  ],
);

const linghunTorchbearerAlpha = createHuntQuest(
  linghunTorchbearer,
  sinnersPitName,
  "Though the sinners pit is seldom used, access to its depths is essential to the execution of the worst of Shen Henda's criminals. However, this has proved to be difficult as of late due to an especially powerful Linghun Torchbearer haunting its rim. Travel to the pit, and destroy the creature.",
  'As you approach the pit, the torchbearer comes into view, the sickly light thrown out by the flicking blazes in its hands illuminating the cold rock of the valley. Slowly, it twists to face you, seemingly unwilling to leave the edge of the pit. Still, it must be destroyed, so you step forward to face it.',
  getNumericReward(600, 'qiCondensation', 'Late'),
  2,
  shenHendaCityName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('qiCondensation'),
    createAeiMaQuestBoardEncounter('qiCondensation'),
  ],
);

export const mausoleumGateRequests = [
  hucaoPack,
  soulHoarderAlpha,
  deguiAlpha,
  linghunTorchbearerAlpha,
];
