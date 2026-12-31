import {
  ziLiang2Early,
  ziLiang3Early,
  ziLiang4Early,
  ziLiang5Early,
  ziLiangName,
  ziLiangUnlocked,
} from '../ziLiangFlags';
import { Realm } from '../../../../types/realm';
import { CharacterRequestEncounter } from '../../../../types';

const lastQuestEncounterMonth = 'ziLiangEncounterMonth';

const ziLiangRealm: Record<Realm, string> = {
  mundane: '1',
  bodyForging: '1',
  meridianOpening: ziLiang2Early,
  qiCondensation: ziLiang3Early,
  coreFormation: ziLiang4Early,
  pillarCreation: ziLiang5Early,
  lifeFlourishing: '',
  worldShaping: '',
  innerGenesis: '',
  soulAscension: '',
};

export const createZiLiangQuestBoardEncounter = (realm: Realm): CharacterRequestEncounter => {
  return {
    condition: `${ziLiangUnlocked} == 1 && ${lastQuestEncounterMonth} != month && ${ziLiangRealm[realm]} == 1`,
    introSteps: [
      {
        kind: 'text',
        text: `Just before facing off against the alpha, you're stopped by a hand on your shoulder. Turning to look, you see ${ziLiangName} grinning at you.`,
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"I was really hoping I'd run into you doing some quests for the locals."`,
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"I knew you wouldn't turn a deaf ear to the people in need, now let's get to it and cut this beast down!"`,
      },
      {
        kind: 'flag',
        flag: lastQuestEncounterMonth,
        value: 'month',
        global: true,
      },
    ],
    character: ziLiangName,
    preRewardSteps: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'laughing',
        text: `"Haha an excellent fight! How are you holding up, {forename}?"`,
      },
      {
        kind: 'text',
        text: `Smiling at him, you slowly relax after claiming victory.`,
      },
      {
        kind: 'approval',
        character: ziLiangName,
        amount: '1',
      },
    ],
    postRewardSteps: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Fantastic work! You go ahead and leave first, I'll check around the area and make sure there isn't anything left to worry about."`,
      },
    ],
    failureSteps: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'shouting',
        text: `"Quickly, back up! I'll take care of this, you get yourself to safety!"`,
      },
    ],
  };
};
