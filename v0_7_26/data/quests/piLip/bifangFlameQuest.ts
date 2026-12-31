import { Quest } from '../../../types/quest';
import { alpha } from '../../../util/alphaBuff';
import { getNumericReward } from '../../../util/getNumericReward';
import { piLipAidFlag, piLipCraftingBonus2, piLipName } from '../../characters/piLip/piLipFlags';
import { bifangCraneCorpseName } from '../../locations/locationNames';
import { bifangManifestation } from '../../monsters/meridianOpening/bifangManifestation';

const piLipBifangFlameFlameAcquired = 'piLipBifangFlameFlameAcquired';
export const piLipBifangFlameFlameDelivered = 'piLipBifangFlameFlameDelivered';

export const piLipBifangFlameQuest: Quest = {
  name: 'Pi Lip: Bifang Flame',
  description:
    "To elevate his crafting, Pi Lip has asked you to take the flame chamber and seal a portion of the Bifang Crane's flames for his use.",
  category: 'side',
  steps: [
    {
      kind: 'event',
      hint: 'Go to the Bifang Crane Corpse and seal a portion of the flame',
      completionCondition: piLipBifangFlameFlameAcquired,
      event: {
        location: bifangCraneCorpseName,
        steps: [
          {
            kind: 'text',
            text: 'The heat radiating off the ever-burning corpse of the Bifang Crane grows more and more overwhelming as you swim closer, boiling the water into a constant stream of superheated bubbles that stream over you. Once again, you enter the crater and approach the flame itself.',
          },
          {
            kind: 'text',
            text: 'Immediately, a towering column of fire breaks off and forms into a horrific tentacled manifestation of fury and flames, even more powerful than the last you faced.',
          },
          {
            kind: 'combat',
            enemies: [alpha(bifangManifestation)],
            victory: [
              {
                kind: 'text',
                text: 'With a final shudder, the flame warps and collapses in on itself, guided by your qi. Carefully, you guide it to enter the flame chamber, and flick the catch shut. Exactly as Pi Lip requested.',
              },
              {
                kind: 'flag',
                flag: piLipBifangFlameFlameAcquired,
                value: '1',
                global: true,
              },
              {
                kind: 'text',
                text: 'With a smile of victory on your face, you begin the long swim back to the surface.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The manifestation proves too much for you, and you are forced to flee. You will need to return when you are better prepared.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      character: piLipName,
      hint: 'Return the sealed flame to Pi Lip',
      event: [
        {
          kind: 'text',
          text: 'You find Pi Lip hunched over a workbench, poring over a complex recipe, taking notes on a pad to his side. When he spots you, he places the items to one side and turns to face you.',
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'smiling',
          text: `"{forename}, good to see you!"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I have the flame"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'startled',
          text: `"You do!? Wonderful news, I've been itching to get my hands on something like that, just think of what I'll be able to accomplish!"`,
        },
        {
          kind: 'text',
          text: 'You hand the flame chamber back to Pi Lip.',
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'offering',
          text: `"Here, I hope this is a fitting reward for something of this rarity."`,
        },
        {
          kind: 'money',
          amount: '' + getNumericReward(2000, 'meridianOpening', 'Late'),
        },
        {
          kind: 'analytics',
          type: 'progression',
          eventName: 'piLipBifangFlameComplete',
        },
        {
          kind: 'flag',
          flag: piLipCraftingBonus2,
          value: `${piLipCraftingBonus2} + 3`,
          global: true,
        },
        {
          kind: 'flag',
          flag: piLipAidFlag,
          value: `${piLipAidFlag} + 5`,
          global: true,
        },
        {
          kind: 'approval',
          character: piLipName,
          amount: '5',
        },
        {
          kind: 'flag',
          flag: piLipBifangFlameFlameDelivered,
          value: '1',
          global: true,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'smiling',
          text: `"Now, if you'll excuse me, I'll be in the Furnace Pagoda."`,
        },
      ],
    },
  ],
  rewards: [],
};
