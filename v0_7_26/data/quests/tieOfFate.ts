import { Quest } from '../../types/quest';
import { realmToName, realmToTier } from '../../types/realm';
import { getBreakthroughQi } from '../../util/getMaxQi';
import { yichanSituationExplained } from '../characters/moHaolang/interactions/yichanFormationCoreDialogue';
import { yichanFormationCoreGiven } from '../characters/tidaoFeng/tidaoFengFlags';
import { yichanCoreLeftAlone, yichanCoreTaken, yichanGivenToMo } from '../flags/eventFlags';
import { yichanFormationCore } from '../items/pillarShards/pc/sources/yichanFormationCore';
import { corruptVoidKeyIII } from '../mysticalRegion/keys/voidKey';
import { itemFlag } from '../../util/flag';
import { tr } from '../../util/translation';

export const tieOfFateIComplete = 'tieOfFateIComplete';

export const tieOfFateI: Quest = {
  name: 'Tie of Fate I',
  description:
    'Tidao Feng claims you owe her for the tribulation lightning you absorbed. She has brought you to the Nine Mountain Sect and ordered you to reach Qi Condensation so you can carry out a task for her.',
  category: 'main',
  steps: [
    {
      kind: 'condition',
      hint: tr('Gather {getBreakthroughQi_result} qi.', {
        getBreakthroughQi_result: getBreakthroughQi('bodyForging', 'Early'),
      }),
      completionCondition: `realm > 1 || realmProgress > 0 || qi >= ${getBreakthroughQi(
        'bodyForging',
        'Early',
      )}`,
    },
    {
      kind: 'condition',
      hint: `Go to the Cultivation Chamber and pass the ${realmToName['bodyForging']} (${realmToTier['bodyForging']}) Middle bottleneck.`,
      completionCondition: 'realm > 1 || realmProgress > 0',
    },
    {
      kind: 'condition',
      hint: tr('Gather {getBreakthroughQi_result} qi.', {
        getBreakthroughQi_result: getBreakthroughQi('bodyForging', 'Middle'),
      }),
      completionCondition: `realm > 1 || realmProgress > 1 || qi >= ${getBreakthroughQi(
        'bodyForging',
        'Middle',
      )}`,
    },
    {
      kind: 'condition',
      hint: `Go to the Cultivation Chamber and pass the ${realmToName['bodyForging']} (${realmToTier['bodyForging']}) Late bottleneck.`,
      completionCondition: 'realm > 1 || realmProgress > 1',
    },
    {
      kind: 'condition',
      hint: tr('Gather {getBreakthroughQi_result} qi.', {
        getBreakthroughQi_result: getBreakthroughQi('bodyForging', 'Late'),
      }),
      completionCondition: `realm > 1 || qi >= ${getBreakthroughQi('bodyForging', 'Late')}`,
    },
    {
      kind: 'condition',
      hint: `Break through into the ${realmToName['meridianOpening']} (${realmToTier['meridianOpening']}) realm with any method.`,
      completionCondition: 'realm > 1',
    },

    {
      kind: 'condition',
      hint: tr('Gather {getBreakthroughQi_result} qi.', {
        getBreakthroughQi_result: getBreakthroughQi('meridianOpening', 'Early'),
      }),
      completionCondition: `realm > 2 || realmProgress > 0 || qi >= ${getBreakthroughQi(
        'meridianOpening',
        'Early',
      )}`,
    },
    {
      kind: 'condition',
      hint: `Go to the Cultivation Chamber and pass the ${realmToName['meridianOpening']} (${realmToTier['meridianOpening']}) Middle bottleneck.`,
      completionCondition: 'realm > 2 || realmProgress > 0',
    },
    {
      kind: 'condition',
      hint: tr('Gather {getBreakthroughQi_result} qi.', {
        getBreakthroughQi_result: getBreakthroughQi('meridianOpening', 'Middle'),
      }),
      completionCondition: `realm > 2 || realmProgress > 1 || qi >= ${getBreakthroughQi(
        'meridianOpening',
        'Middle',
      )}`,
    },
    {
      kind: 'condition',
      hint: `Go to the Cultivation Chamber and pass the ${realmToName['meridianOpening']} (${realmToTier['meridianOpening']}) Late bottleneck.`,
      completionCondition: 'realm > 2 || realmProgress > 1',
    },
    {
      kind: 'condition',
      hint: tr('Gather {getBreakthroughQi_result} qi.', {
        getBreakthroughQi_result: getBreakthroughQi('meridianOpening', 'Late'),
      }),
      completionCondition: `realm > 2 || qi >= ${getBreakthroughQi('meridianOpening', 'Late')}`,
    },
    {
      kind: 'condition',
      hint: `Break through into the ${realmToName['qiCondensation']} (${realmToTier['qiCondensation']}) realm with any method.`,
      completionCondition: 'realm > 2',
    },
    {
      kind: 'condition',
      hint: 'Speak to Tidao Feng',
      completionCondition: tieOfFateIComplete,
    },
  ],
  failureCondition: tieOfFateIComplete,
  rewards: [],
};

export const tieOfFateII: Quest = {
  name: 'Tie of Fate II',
  description:
    'Tidao Feng has said that to sever the tie of fate between you, you must aid her in acquiring a particular device from a Mystical Region.',
  category: 'main',
  steps: [
    {
      kind: 'collect',
      item: corruptVoidKeyIII.name,
      amount: 1,
      // The key is spent opening the Region, so once the deepest chamber has
      // been reached this step must stay satisfied. Without the bypass the step
      // snaps back to 0/1 the moment the key is consumed and the quest reads as
      // stuck (issue: "key was used up but the quest never completed").
      completionCondition: `${yichanCoreTaken} == 1 || ${yichanCoreLeftAlone} == 1`,
      hint: `Acquire a ${corruptVoidKeyIII.name} from Tidao Feng.`,
    },
    {
      kind: 'collect',
      item: yichanFormationCore.name,
      amount: 1,
      // The core leaves the inventory when it is handed over, and sits outside
      // it entirely when the player stores it.
      completionCondition: `${yichanGivenToMo} == 1 || ${yichanFormationCoreGiven} == 1 || storage_${itemFlag(yichanFormationCore.name)} > 0`,
      hint: `Use the key to open a Mystical Region and acquire the item at its deepest point whilst you are in the Qi Condensation realm.`,
    },
    {
      kind: 'condition',
      hint: `Return the ${yichanFormationCore.name} to Tidao Feng.`,
      completionCondition: yichanFormationCoreGiven,
    },
  ],
  // Leaving the orb in the formation, or handing the core to Mo Haolang, both
  // put the objective permanently out of reach, so the quest fails outright.
  failureCondition: `realm > 3 || ${yichanFormationCoreGiven} == 1 || ${yichanSituationExplained} == 1 || ${yichanCoreLeftAlone} == 1 || ${yichanGivenToMo} == 1`,
  rewards: [],
};

export const tieOfFateQuests = [tieOfFateI, tieOfFateII];
