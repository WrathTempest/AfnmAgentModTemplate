import { gorashi } from '../../../monsters/bodyForging/gorashi';
import { TalkCharacterInteraction } from '../../../../types/character';
import { ziLiangName } from '../ziLiangFlags';

export const interaction1Early: TalkCharacterInteraction = {
  condition: '1',
  event: [
    {
      kind: 'text',
      text: `You find ${ziLiangName} sifting through request fliers and other papers while thinking about something.`,
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'smiling',
      text: `"Hey {forename}, good to see you. What brings you?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I just saw you and decided to say hello."`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'laughing',
              text: `"Ha, quite the free time you have, huh. Don't you have cultivation to be focusing on, oh great sect disciple?" He says with a warm smile.`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              text: `"Actually, if you have the free time, might I suggest the request boards in the nearby villages? They all could certainly use the help."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"And who knows, maybe you'll run into me on a request and we can work together!" He says with a laugh.`,
            },
          ],
        },
        {
          text: `"What have you got there?"`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'thoughtful',
              text: `"Letters, from friends around the area. Oh, and a request I'm working on. A real troublesome ${gorashi.name} was spotted, bigger and fiercer than normal. They think it's an alpha. Certainly too much for the mortal guards to handle."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'serious',
              text: `"You know it's up to people like you and I, to protect the people around us. I've said it before, but those nobles certainly don't care about anyone but themselves after all."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Anyway, I best get going. The sooner I handle this, the more at ease I'll be. Take care!"`,
            },
          ],
        },
        {
          text: `"Nothing for now"`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              text: `"Odd... I'll be seeing you another time then. Be well."`,
            },
          ],
        },
      ],
    },
  ],
};
