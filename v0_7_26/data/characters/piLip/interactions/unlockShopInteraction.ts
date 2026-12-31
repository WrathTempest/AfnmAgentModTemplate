import { TalkCharacterInteraction } from '../../../../types/character';
import { tutorialCompleteMonth } from '../../../quests/questFlags';
import { piLipName, piLipShopUnlocked } from '../piLipFlags';

export const unlockShopInteraction: TalkCharacterInteraction = {
  notifyCondition: '1',
  condition: `(month - ${tutorialCompleteMonth}) >= 2 && ${piLipShopUnlocked} == 0`,
  event: [
    {
      kind: 'text',
      text: `You find ${piLipName} hunched over a workbench, an eclectic assortment of materials scattered out before him. As you approach, he looks up and flashes you a smile.`,
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"{forename}, just who I wanted to see. I have a little proposal for you, I think we can help each other out. As you are probably aware, crafting is my <i>thing</i>, but the costs of all those materials quickly add up. You, I hear, have been maintaining a steady income."`,
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'serious',
      text: `"I've learned some crafting actions that I think may be of use to you, and I'd be willing to teach them to you for just a small amount of spirit stones. You help me, I help you. How does that sound?"`,
    },
    {
      kind: 'flag',
      flag: piLipShopUnlocked,
      value: '1',
      global: true,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Not Interested"`,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'shrugging',
              text: `"Ah. Well, if you change your mind, you know where to find me."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"Show me what you've got"`,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              text: `"Perfect! Take a look."`,
            },
            {
              kind: 'tradeWithCharacter',
              character: piLipName,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"If you ever want to buy anything more, you know where to find me."`,
            },
          ],
        },
      ],
    },
  ],
};
