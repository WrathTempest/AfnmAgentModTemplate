import { CharacterCraftingEncounter } from '../../../../types/CharacterCraftingEncounter';
import { piLipAidFlag, piLipCompanionCraftMonth, piLipName } from '../piLipFlags';
import { getRelTierFlag } from '../../../../util/getRelTierFlag';

const piLipFriendFlag = getRelTierFlag(piLipName, 'Friends');

export const piLipCraftingCompanionEncounter: CharacterCraftingEncounter = {
  condition: `${piLipFriendFlag} == 1 && month >= ${piLipCompanionCraftMonth} && {rng} < 0.5`,
  character: piLipName,
  introSteps: [
    {
      kind: 'text',
      text: `You find Pi Lip outside the crafting hall, a half-finished talisman blank held up to the light, frowning at something on its surface.`,
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'serious',
      text: `"Oh, {forename}. You have a commission?" He pockets the blank. "I was heading in there myself. Let me work alongside you. I've been getting poor results on my qi channeling lately and I want to see how you handle it."`,
    },
    {
      kind: 'flag',
      flag: piLipCompanionCraftMonth,
      value: 'month + 3',
      global: true,
    },
    {
      kind: 'approval',
      character: piLipName,
      amount: '1',
    },
    {
      kind: 'flag',
      flag: piLipAidFlag,
      value: `${piLipAidFlag} + 1`,
      global: true,
    },
  ],
  exitSteps: [],
};
