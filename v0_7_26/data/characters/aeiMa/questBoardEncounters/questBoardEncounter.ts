import {
  aeiMa2Early,
  aeiMa3Early,
  aeiMa4Early,
  aeiMa5Early,
  aeiMaName,
  aeiMaUnlocked,
} from '../aeiMaFlags';
import { Realm } from '../../../../types/realm';
import { CharacterRequestEncounter } from '../../../../types';

const lastQuestEncounterMonth = 'aeiMaQuestEncounterMonth';

const aeiMaRealm: Record<Realm, string> = {
  mundane: '1',
  bodyForging: '1',
  meridianOpening: aeiMa2Early,
  qiCondensation: aeiMa3Early,
  coreFormation: aeiMa4Early,
  pillarCreation: aeiMa5Early,
  lifeFlourishing: '',
  worldShaping: '',
  innerGenesis: '',
  soulAscension: '',
};

export const createAeiMaQuestBoardEncounter = (realm: Realm): CharacterRequestEncounter => {
  return {
    condition: `${aeiMaUnlocked} == 1 && ${lastQuestEncounterMonth} != month && ${aeiMaRealm[realm]} == 1`,
    introSteps: [
      {
        kind: 'text',
        text: `A familiar flash of red cuts across the ruins ahead, and you spot ${aeiMaName} crouched on a broken slab with her fists set on her knees. She's watching the alpha. She doesn't look surprised to see you at all.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"{forename}. You took the job too?" She unfolds from the slab in one smooth motion. "Good. I've been itching for a real fight, and that thing in there has been giving me bad vibes all morning."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"Let's get this done. Stay close, it's going to be ugly."`,
      },
      {
        kind: 'flag',
        flag: lastQuestEncounterMonth,
        value: 'month',
        global: true,
      },
    ],
    character: aeiMaName,
    preRewardSteps: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"Ha! That's more like it." Aei Ma bounces on her heels, qi still flickering from her arms. "Good work in there, {forename}."`,
      },
    ],
    postRewardSteps: [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Grab the reward." Aei Ma cracks her knuckles. "I'm pushing deeper. Something meaner has to be lurking."`,
      },
    ],
    failureSteps: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"Fall back! I'll hold it, go!"`,
      },
    ],
  };
};
