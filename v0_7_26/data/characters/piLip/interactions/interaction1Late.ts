import { TalkCharacterInteraction } from '../../../../types/character';
import { piLip1Late, piLipName } from '../piLipFlags';
import { doNotDisturbOff } from '../utils/goAwayInteractionSteps';

export const interaction1Late: TalkCharacterInteraction = {
  condition: piLip1Late,
  event: [
    {
      kind: 'text',
      text: `You find ${piLipName} hunched over a workbench, an eclectic assortment of materials scattered out before him. As you approach, he looks up and flashes you a smile.`,
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"Hi there, {forename}. What's up?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Any advice on the Body Forging breakthrough?"`,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"I'd aim for <name>Sparkling Body</name>. You need to forge three different parts of your body, each with its own infusion reagent. Start with a <itm>Flesh Molding Pill</itm>, then use a <itm>Flesh Incineration Pill</itm>, and finish with a <itm>Flesh Annihilation Pill</itm>. Some of those recipes are difficult, but I can help you craft them. You'll need to bring the recipes and materials yourself."`,
            },
          ],
        },
        doNotDisturbOff(),
        {
          text: `"Nothing for now"`,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"Well, take care of yourself then, and I'll see you around."`,
            },
          ],
        },
      ],
    },
  ],
};
